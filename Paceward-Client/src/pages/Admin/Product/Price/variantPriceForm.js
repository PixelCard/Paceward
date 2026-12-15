const toDateSafe = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const toDateTimeLocalValue = (date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

const addMonths = (date, months) => {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
};

const addYears = (date, years) => {
  const next = new Date(date);
  next.setFullYear(next.getFullYear() + years);
  return next;
};

export const resolveVariantPriceWindow = (validFrom, validTo, now = new Date()) => {
  const errors = {};

  let startDate = validFrom ? toDateSafe(validFrom) : new Date(now);
  if (!startDate) {
    errors.validFrom = "Thoi gian bat dau khong hop le.";
  }

  let endDate = null;
  if (validTo) {
    endDate = toDateSafe(validTo);
    if (!endDate) {
      errors.validTo = "Thoi gian ket thuc khong hop le.";
    }
  } else if (startDate) {
    endDate = validFrom ? addMonths(startDate, 6) : addYears(startDate, 1);
  }

  if (startDate && endDate && startDate >= endDate) {
    errors.timeRange = "Thoi gian ket thuc phai lon hon thoi gian bat dau.";
  }

  return {
    errors,
    startDate,
    endDate,
    finalValidFrom: startDate ? toDateTimeLocalValue(startDate) : validFrom,
    finalValidTo: endDate ? toDateTimeLocalValue(endDate) : validTo,
  };
};

export { toDateSafe, toDateTimeLocalValue };
