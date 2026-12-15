const getOptionalValueId = (row) =>
  Number(row?.optionalValueId ?? row?.OptionalValueId ?? 0);

export const pickPreviewPriceRecord = (priceHistory, optionalValueId = null) => {
  const rows = Array.isArray(priceHistory) ? priceHistory : [];
  if (rows.length === 0) return null;

  const normalizedOptionalValueId = Number(optionalValueId) > 0 ? Number(optionalValueId) : null;

  if (normalizedOptionalValueId != null) {
    return rows.find((row) => getOptionalValueId(row) === normalizedOptionalValueId) || null;
  }

  return rows[0] || null;
};
