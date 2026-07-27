import { NextResponse } from "next/server";
import { canDeleteDrawingReview } from "@/lib/drawingReviewDeletion";
import { getAdminDb, getAdminStorageBucket } from "@/lib/firebaseAdmin";
import { canAccessProject, verifyApiCaller } from "@/lib/serverAuth";
import type { DrawingReviewStatus } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await verifyApiCaller(request);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const { id } = await params;
  const database = getAdminDb();
  const reviewRef = database.collection("drawing_reviews").doc(id);
  const reviewSnapshot = await reviewRef.get();
  const review = reviewSnapshot.data();

  if (!reviewSnapshot.exists || !review) {
    return NextResponse.json({ ok: false, error: "找不到這筆審圖紀錄。" }, { status: 404 });
  }

  const projectId = String(review.projectId ?? "");
  const projectSnapshot = await database.collection("projects").doc(projectId).get();
  if (!canAccessProject(auth.caller, projectSnapshot.data())) {
    return NextResponse.json({ ok: false, error: "沒有權限刪除這筆審圖紀錄。" }, { status: 403 });
  }

  const status = normalizeStatus(review.status);
  if (!canDeleteDrawingReview(auth.caller.role, status)) {
    const error = isRunning(status)
      ? "審圖正在分析中，為避免資料損壞，目前不能刪除。"
      : "這個角色沒有權限刪除此狀態的審圖紀錄。";
    return NextResponse.json({ ok: false, error }, { status: 403 });
  }

  const storagePrefix = `drawing-reviews/${projectId}/${id}/`;
  const storagePaths = [
    String(review.sourceStoragePath ?? ""),
    String(review.reportStoragePath ?? "")
  ].filter(Boolean);
  if (storagePaths.some((path) => !path.startsWith(storagePrefix))) {
    console.error("Drawing review contains an invalid storage path", { reviewId: id });
    return NextResponse.json({ ok: false, error: "審圖檔案路徑異常，已停止刪除並請管理者檢查。" }, { status: 400 });
  }

  try {
    await Promise.all(storagePaths.map((path) => getAdminStorageBucket().file(path).delete({ ignoreNotFound: true })));
  } catch (caught) {
    console.error("Drawing review file deletion failed", {
      reviewId: id,
      message: caught instanceof Error ? caught.message : "Unknown storage deletion error"
    });
    return NextResponse.json({ ok: false, error: "刪除審圖檔案失敗，紀錄尚未刪除，請稍後再試。" }, { status: 502 });
  }

  const [findingsSnapshot, contextSnapshot] = await Promise.all([
    database.collection("drawing_review_findings").where("reviewId", "==", id).get(),
    database.collection("drawing_review_contexts").doc(id).get()
  ]);

  const batch = database.batch();
  findingsSnapshot.docs.forEach((finding) => batch.delete(finding.ref));
  if (contextSnapshot.exists) batch.delete(contextSnapshot.ref);
  batch.delete(reviewRef);

  const auditRef = database.collection("audit_logs").doc();
  batch.set(auditRef, {
    actorUid: auth.caller.uid,
    actorEmail: auth.caller.email,
    actorName: auth.caller.displayName,
    action: "delete",
    resourceType: "drawing_review",
    resourceId: id,
    resourceName: `${String(review.projectNameSnapshot ?? "")} / ${String(review.sourceFileName ?? "")}`,
    changes: [
      { field: "案件", before: String(review.projectNameSnapshot ?? ""), after: "" },
      { field: "PDF", before: String(review.sourceFileName ?? ""), after: "" },
      { field: "審圖狀態", before: status, after: "" }
    ],
    createdAt: new Date()
  });

  await batch.commit();

  return NextResponse.json({ ok: true, deleted: true });
}

function normalizeStatus(value: unknown): DrawingReviewStatus {
  if (
    value === "extracting" ||
    value === "analyzing" ||
    value === "validating" ||
    value === "cross_checking" ||
    value === "generating_report" ||
    value === "completed" ||
    value === "failed"
  ) {
    return value;
  }
  return "queued";
}

function isRunning(status: DrawingReviewStatus) {
  return !["queued", "completed", "failed"].includes(status);
}
