import test from "node:test";
import assert from "node:assert/strict";

import { pickPreviewPriceRecord } from "./variantPricePreview.js";

test("picks the exact optional value record when option context is present", () => {
  const priceHistory = [
    { id: 2003, optionalValueId: 2, price: 20000000 },
    { id: 2002, optionalValueId: 1, price: 3000000 },
  ];

  const result = pickPreviewPriceRecord(priceHistory, 1);

  assert.equal(result?.id, 2002);
});

test("returns the first row when there is no option-value context", () => {
  const priceHistory = [
    { id: 2003, optionalValueId: 2, price: 20000000 },
    { id: 2002, optionalValueId: 1, price: 3000000 },
  ];

  const result = pickPreviewPriceRecord(priceHistory, null);

  assert.equal(result?.id, 2003);
});

test("returns null when the current option has no matching price row", () => {
  const priceHistory = [
    { id: 2003, optionalValueId: 2, price: 20000000 },
  ];

  const result = pickPreviewPriceRecord(priceHistory, 1);

  assert.equal(result, null);
});
