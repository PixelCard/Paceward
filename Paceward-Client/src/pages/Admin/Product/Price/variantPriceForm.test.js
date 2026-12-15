import test from "node:test";
import assert from "node:assert/strict";

import { resolveVariantPriceWindow } from "./variantPriceForm.js";

test("allows empty validFrom and validTo by auto-filling both values", () => {
  const now = new Date("2026-07-01T13:00:00.000Z");

  const result = resolveVariantPriceWindow("", "", now);

  assert.equal(result.errors.validFrom, undefined);
  assert.equal(result.errors.validTo, undefined);
  assert.equal(result.errors.timeRange, undefined);
  assert.equal(new Date(result.finalValidFrom).toISOString(), "2026-07-01T13:00:00.000Z");
  assert.equal(new Date(result.finalValidTo).toISOString(), "2027-07-01T13:00:00.000Z");
});

test("allows empty validTo by auto-extending six months from validFrom", () => {
  const result = resolveVariantPriceWindow("2026-07-01T20:16", "", new Date("2026-07-01T13:00:00.000Z"));

  assert.equal(result.errors.validTo, undefined);
  assert.equal(result.finalValidFrom, "2026-07-01T20:16");
  assert.equal(result.finalValidTo, "2027-01-01T20:16");
});
