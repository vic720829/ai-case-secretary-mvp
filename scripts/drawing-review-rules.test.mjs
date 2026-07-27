import assert from "node:assert/strict";
import { drawingReviewRules, DRAWING_REVIEW_RULE_SET_VERSION } from "../src/lib/drawingReviewRules.ts";

assert.equal(DRAWING_REVIEW_RULE_SET_VERSION, "company-v1.3");
assert.equal(drawingReviewRules.length, 63);
assert.equal(new Set(drawingReviewRules.map((rule) => rule.code)).size, drawingReviewRules.length);

for (const rule of drawingReviewRules) {
  assert.ok(rule.code, "每條規則都必須有編號");
  assert.ok(rule.title, `${rule.code} 必須有名稱`);
  assert.ok(rule.check, `${rule.code} 必須有檢查內容`);
  assert.ok(["fatal", "warning", "insufficient"].includes(rule.severity), `${rule.code} 嚴重度不正確`);
}

assert.match(drawingReviewRules.find((rule) => rule.code === "DESK-HEIGHT-001")?.check ?? "", /760 mm/);
assert.match(drawingReviewRules.find((rule) => rule.code === "WARDROBE-HINGED-001")?.check ?? "", /600 mm/);
assert.match(drawingReviewRules.find((rule) => rule.code === "WARDROBE-SLIDING-001")?.check ?? "", /650 mm/);
assert.equal(drawingReviewRules.find((rule) => rule.code === "WOOD-FLOOR-001")?.severity, "warning");
assert.match(drawingReviewRules.find((rule) => rule.code === "SHOE-CABINET-001")?.appliesWhen ?? "", /350–379 mm/);
assert.match(drawingReviewRules.find((rule) => rule.code === "SHOE-CABINET-001")?.check ?? "", /380 mm/);
assert.match(drawingReviewRules.find((rule) => rule.code === "SHOE-CABINET-002")?.appliesWhen ?? "", /小於 350 mm/);
assert.equal(drawingReviewRules.find((rule) => rule.code === "SHOE-CABINET-002")?.severity, "insufficient");
assert.match(drawingReviewRules.find((rule) => rule.code === "ELECTRICAL-COUNT-001")?.check ?? "", /各圖面數量與差異/);
assert.equal(drawingReviewRules.find((rule) => rule.code === "ELECTRICAL-COUNT-001")?.severity, "fatal");
assert.match(drawingReviewRules.find((rule) => rule.code === "ELECTRICAL-POSITION-001")?.check ?? "", /完成面高度/);
assert.match(drawingReviewRules.find((rule) => rule.code === "PANEL-OPENING-001")?.check ?? "", /開孔漏畫/);
assert.match(drawingReviewRules.find((rule) => rule.code === "TV-CABLE-001")?.check ?? "", /貓道|連通管/);
assert.match(drawingReviewRules.find((rule) => rule.code === "TV-CABLE-001")?.check ?? "", /110V.*弱電/);
assert.equal(drawingReviewRules.find((rule) => rule.code === "CEILING-FIXTURE-INTERFERENCE-001")?.severity, "fatal");
assert.match(drawingReviewRules.find((rule) => rule.code === "CEILING-ACCESS-CABINET-001")?.check ?? "", /維修孔/);
assert.match(drawingReviewRules.find((rule) => rule.code === "CABINET-WALL-FILLER-001")?.check ?? "", /收邊板/);
assert.equal(drawingReviewRules.find((rule) => rule.code === "CABINET-DOOR-HARDWARE-001")?.severity, "insufficient");
assert.match(drawingReviewRules.find((rule) => rule.code === "COUNTER-OVERHANG-SUPPORT-001")?.check ?? "", /支撐方式/);
assert.match(drawingReviewRules.find((rule) => rule.code === "PROJECT-SUMMARY-COVERAGE-001")?.check ?? "", /不重新讀取 LINE 訊息/);
assert.ok(drawingReviewRules.every((rule) => rule.category && rule.appliesWhen));

console.log("Drawing review rule contract tests passed.");
