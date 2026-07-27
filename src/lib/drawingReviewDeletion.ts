import type { DrawingReviewStatus, UserRole } from "@/lib/types";

export function canDeleteDrawingReview(role: UserRole, status: DrawingReviewStatus) {
  if (status === "queued" || status === "failed") {
    return role === "owner" || role === "admin" || role === "manager";
  }

  if (status === "completed") {
    return role === "owner" || role === "admin";
  }

  return false;
}

