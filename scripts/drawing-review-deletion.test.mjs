import assert from "node:assert/strict";
import { canDeleteDrawingReview } from "../src/lib/drawingReviewDeletion.ts";

for (const role of ["owner", "admin", "manager"]) {
  assert.equal(canDeleteDrawingReview(role, "queued"), true);
  assert.equal(canDeleteDrawingReview(role, "failed"), true);
}

assert.equal(canDeleteDrawingReview("owner", "completed"), true);
assert.equal(canDeleteDrawingReview("admin", "completed"), true);
assert.equal(canDeleteDrawingReview("manager", "completed"), false);

for (const role of ["staff", "viewer"]) {
  assert.equal(canDeleteDrawingReview(role, "queued"), false);
  assert.equal(canDeleteDrawingReview(role, "failed"), false);
  assert.equal(canDeleteDrawingReview(role, "completed"), false);
}

for (const status of ["extracting", "analyzing", "validating", "cross_checking", "generating_report"]) {
  assert.equal(canDeleteDrawingReview("owner", status), false);
  assert.equal(canDeleteDrawingReview("admin", status), false);
  assert.equal(canDeleteDrawingReview("manager", status), false);
}

console.log("Drawing review deletion policy tests passed.");

