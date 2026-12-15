import { PRICE_STATUS } from "../constrants/status.js";

const getNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const getPriceStatus = (row) => getNumber(row?.status, PRICE_STATUS.INACTIVE);
const getOptionalValueId = (row) => {
  const raw = row?.optionalValueId ?? row?.OptionalValueId;
  if (raw == null) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const toDateOrFallback = (value, fallback) => {
  const parsed = value ? new Date(value) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) return parsed;
  return new Date(fallback);
};

const sortByRecentValidFrom = (a, b) =>
  toDateOrFallback(b?.validFrom, "1970-01-01").getTime() -
  toDateOrFallback(a?.validFrom, "1970-01-01").getTime();

const pickActiveWithinRows = (rows, now) => {
  const isWithinRange = (row) => {
    const from = toDateOrFallback(row?.validFrom, "1970-01-01");
    const to = toDateOrFallback(row?.validTo, "2099-12-31");
    return now >= from && now <= to;
  };

  const pickByStatus = (status) =>
    rows
      .filter((row) => getPriceStatus(row) === status && isWithinRange(row))
      .sort(sortByRecentValidFrom);

  const activeRows = pickByStatus(PRICE_STATUS.ACTIVE);
  if (activeRows.length > 0) return activeRows[0];

  const fallbackRows = pickByStatus(PRICE_STATUS.INACTIVE);
  if (fallbackRows.length > 0) return fallbackRows[0];

  return (
    [...rows].sort(
      (a, b) =>
        sortByRecentValidFrom(a, b) ||
        getNumber(b?.id ?? b?.Id) - getNumber(a?.id ?? a?.Id)
    )[0] || null
  );
};

export const getSelectedOptionalValueId = (selectedByGroup = {}) => {
  const preferred = getNumber(selectedByGroup?.[1] ?? selectedByGroup?.["1"], 0);
  if (preferred > 0) return preferred;

  return (
    Object.values(selectedByGroup || {})
      .map((id) => getNumber(id, 0))
      .find((id) => id > 0) || null
  );
};

export const pickActivePriceRowForSelection = (rows = [], selectedOptionalValueId = null, now = new Date()) => {
  const allRows = Array.isArray(rows) ? rows : [];
  if (allRows.length === 0) return null;

  const normalizedSelectedId = getNumber(selectedOptionalValueId, 0);
  if (normalizedSelectedId > 0) {
    const exactRows = allRows.filter((row) => getOptionalValueId(row) === normalizedSelectedId);
    const exactActive = pickActiveWithinRows(exactRows, now);
    if (exactActive) return exactActive;
  }

  const baseRows = allRows.filter((row) => getOptionalValueId(row) == null);
  const baseActive = pickActiveWithinRows(baseRows, now);
  if (baseActive) return baseActive;

  return pickActiveWithinRows(allRows, now);
};
