import React, { useEffect, useMemo, useRef, useState, forwardRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { NumericFormat } from "react-number-format";
import {
  Button,
  Card,
  CardContent,
  Chip,
  Fade,
  IconButton,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Paper,
} from "@mui/material";
import {
  AccessTime as TimeIcon,
  ArrowBack as ArrowBackIcon,
  CalendarMonth as CalendarIcon,
  Calculate as CalculateIcon,
  Delete as DeleteIcon,
  Discount as DiscountIcon,
  History as HistoryIcon,
  Image as ImageIcon,
  Money as MoneyIcon,
  Save as SaveIcon,
  Tune as OptionValueIcon,
} from "@mui/icons-material";

import Sidebar from "../../../../components/navigation/Sidebar";
import useVariantPrices from "../../../../hooks/useVariantPrices";
import notify from "../../../../utils/notify";
import productVariantsApi from "../../../../api/Product/productVariants";
import variantPricesApi from "../../../../api/Product/variantPrices";
import { PRICE_STATUS, VARIANT_STATUS } from "../../../../constrants/status";
import {
  resolveVariantPriceWindow,
  toDateSafe,
  toDateTimeLocalValue,
} from "./variantPriceForm";
import { pickPreviewPriceRecord } from "./variantPricePreview";

const RANK_PREVIEW = [
  { value: 0, label: "Standard", color: "text-slate-700", bg: "bg-slate-50 border-slate-200" },
  { value: 1, label: "Silver", color: "text-cyan-700", bg: "bg-cyan-50 border-cyan-200" },
  { value: 2, label: "Gold", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
  { value: 3, label: "Diamond", color: "text-fuchsia-700", bg: "bg-fuchsia-50 border-fuchsia-200" },
];

const parsePositiveInt = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

const getVariantId = (row) =>
  parsePositiveInt(
    row?.id ?? row?.variantId ?? row?.variantID ?? row?.productVariantId ?? row?.ProductVariantId,
    0
  );

const getProductId = (row) =>
  parsePositiveInt(row?.productId ?? row?.ProductId ?? row?.productID ?? row?.ProductID, 0);

const getVariantStatus = (row) =>
  Number(row?.status ?? row?.Status ?? VARIANT_STATUS.INACTIVE);

const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || "Unknown error";

const NumericFormatCustom = forwardRef(function NumericFormatCustom(props, ref) {
  const { onChange, name, ...other } = props;
  return (
    <NumericFormat
      {...other}
      getInputRef={ref}
      onValueChange={(values) => {
        onChange({
          target: { name, value: values.floatValue ?? 0 },
        });
      }}
      thousandSeparator="."
      decimalSeparator=","
      decimalScale={0}
      isAllowed={(values) => {
        const { floatValue } = values;
        return floatValue === undefined || floatValue >= 0;
      }}
      allowNegative={false}
    />
  );
});

const VariantPriceManager = () => {
  const { variantId: routeVariantId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const guardNotifiedRef = useRef(false);

  const numericVariantId = useMemo(() => parsePositiveInt(routeVariantId), [routeVariantId]);
  const from = searchParams.get("from");
  const optionalValueId = useMemo(
    () => parsePositiveInt(searchParams.get("optionalValueId")),
    [searchParams]
  );
  const hasValidVariant = numericVariantId > 0;
  const hasOptionValueContext = hasValidVariant && optionalValueId > 0 && from === "option-values";
  const contextQuery = useMemo(() => {
    const params = new URLSearchParams();
    params.set("from", "option-values");
    params.set("optionalValueId", String(optionalValueId));
    return params.toString();
  }, [optionalValueId]);

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("products");

  const {
    loading,
    calculatedData,
    priceHistory,
    setCalculatedData,
    createPrice,
    fetchCalculatedPrice,
    fetchCalculatedPriceByRank,
    fetchPriceHistory,
    deletePrice,
  } = useVariantPrices();

  const [formData, setFormData] = useState({
    variantId: numericVariantId,
    currency: "VND",
    price: 0,
    discountPrice: 0,
    status: PRICE_STATUS.ACTIVE,
    validFrom: "",
    validTo: "",
  });

  const [createdPriceId, setCreatedPriceId] = useState(null);
  const [rankPricePreview, setRankPricePreview] = useState({});
  const [loadingRankPreview, setLoadingRankPreview] = useState(false);
  const [errors, setErrors] = useState({});
  const [latestSavedPayload, setLatestSavedPayload] = useState(null);
  const [isApplyingAll, setIsApplyingAll] = useState(false);
  const [applyAllSummary, setApplyAllSummary] = useState(null);

  const loadCalculatedPreview = async (variantPriceId) => {
    setCreatedPriceId(variantPriceId);
    await fetchCalculatedPrice(variantPriceId);

    setLoadingRankPreview(true);
    const rankEntries = await Promise.all(
      RANK_PREVIEW.map(async (rankMeta) => {
        try {
          const data = await fetchCalculatedPriceByRank(variantPriceId, rankMeta.value);
          return [rankMeta.value, data];
        } catch (error) {
          console.error(`Khong tinh duoc gia theo rank=${rankMeta.value}`, error);
          return [rankMeta.value, null];
        }
      })
    );

    setRankPricePreview(Object.fromEntries(rankEntries));
    setLoadingRankPreview(false);
  };

  useEffect(() => {
    if (hasValidVariant) return;
    if (guardNotifiedRef.current) return;

    guardNotifiedRef.current = true;
    notify.failed("VariantId khong hop le.");

    navigate("/product-variants", { replace: true });
  }, [hasValidVariant, navigate]);

  useEffect(() => {
    if (!hasValidVariant) return;
    fetchPriceHistory(numericVariantId, hasOptionValueContext ? optionalValueId : null);
  }, [fetchPriceHistory, hasValidVariant, hasOptionValueContext, numericVariantId, optionalValueId]);

  useEffect(() => {
    const previewRow = pickPreviewPriceRecord(
      priceHistory,
      hasOptionValueContext ? optionalValueId : null
    );

    if (!previewRow?.id) {
      setCreatedPriceId(null);
      setCalculatedData(null);
      setRankPricePreview({});
      setLoadingRankPreview(false);
      return;
    }

    if (Number(previewRow.id) === Number(createdPriceId)) {
      return;
    }

    loadCalculatedPreview(previewRow.id);
  }, [
    createdPriceId,
    fetchCalculatedPrice,
    fetchCalculatedPriceByRank,
    hasOptionValueContext,
    optionalValueId,
    priceHistory,
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" || name === "discountPrice" ? Number(value) : value,
    }));

    if (errors[name] || errors.timeRange) {
      setErrors((prev) => ({ ...prev, [name]: null, timeRange: null }));
    }
  };

  const toIsoOrNull = (value) => {
    const date = toDateSafe(value);
    return date ? date.toISOString() : null;
  };

  const normalizeRange = (fromValue, toValue) => {
    const MIN_DATE = new Date("1970-01-01T00:00:00.000Z");
    const MAX_DATE = new Date("9999-12-31T23:59:59.999Z");
    return {
      start: toDateSafe(fromValue) || MIN_DATE,
      end: toDateSafe(toValue) || MAX_DATE,
    };
  };

  const isRangeOverlap = (left, right) => {
    return left.start.getTime() < right.end.getTime() && right.start.getTime() < left.end.getTime();
  };

  const findOverlappedPriceConfig = (fromValue, toValue) => {
    const incoming = normalizeRange(fromValue, toValue);
    return (
      (priceHistory || []).find((row) => {
        if (Number(row.status) !== PRICE_STATUS.ACTIVE) return false;
        const existing = normalizeRange(row.validFrom, row.validTo);
        return isRangeOverlap(incoming, existing);
      }) || null
    );
  };

  const resolvedWindow = useMemo(
    () => resolveVariantPriceWindow(formData.validFrom, formData.validTo),
    [formData.validFrom, formData.validTo]
  );

  const formatDateDisplay = (dateString) => {
    if (!dateString) return "Khong gioi han";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "Khong hop le";
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount || 0);
  };

  const getPriceStatus = (fromValue, toValue, statusDB) => {
    if (Number(statusDB) !== PRICE_STATUS.ACTIVE) {
      return { label: "Da huy", bg: "bg-gray-100 text-gray-500 border-gray-200" };
    }

    const now = new Date();
    const start = fromValue ? new Date(fromValue) : new Date("1970-01-01");
    const end = toValue ? new Date(toValue) : new Date("2099-12-31");

    if (now < start) {
      return { label: "Sap dien ra", bg: "bg-amber-50 text-amber-700 border border-amber-200" };
    }
    if (now >= start && now <= end) {
      return { label: "Dang ap dung", bg: "bg-green-50 text-green-700 border border-green-200" };
    }
    return { label: "Da ket thuc", bg: "bg-red-50 text-red-700 border border-red-200" };
  };

  const handleSubmitSafe = async () => {
    const newErrors = {};

    if (Number(formData.price) <= 0) {
      newErrors.price = "Gia goc phai lon hon 0.";
    }

    if (Number(formData.discountPrice) > Number(formData.price)) {
      newErrors.discountPrice = "Giam gia khong duoc lon hon gia goc.";
    }

    const { errors: windowErrors, finalValidFrom, finalValidTo } = resolveVariantPriceWindow(
      formData.validFrom,
      formData.validTo
    );
    Object.assign(newErrors, windowErrors);

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const conflictConfig =
      Number(formData.status) === PRICE_STATUS.ACTIVE
        ? findOverlappedPriceConfig(finalValidFrom, finalValidTo)
        : null;

    if (conflictConfig) {
      setErrors({
        timeRange: `Khung thoi gian bi trung voi cau hinh #${conflictConfig.id} (${formatDateDisplay(
          conflictConfig.validFrom
        )} - ${formatDateDisplay(conflictConfig.validTo)}).`,
      });
      return;
    }

    const apiPayload = {
      ...formData,
      variantId: numericVariantId,
      optionalValueId: hasOptionValueContext ? optionalValueId : null,
      validFrom: toIsoOrNull(finalValidFrom),
      validTo: toIsoOrNull(finalValidTo),
    };

    const result = await createPrice(apiPayload);
    if (result.success) {
      setErrors({});
      setApplyAllSummary(null);
      setFormData((prev) => ({ ...prev, validFrom: finalValidFrom, validTo: finalValidTo }));
      setLatestSavedPayload(apiPayload);

      if (result.data && result.data.id) {
        await loadCalculatedPreview(result.data.id);
      }
    }
  };

  const handleApplyPriceToAllVariants = async () => {
    if (!latestSavedPayload) {
      notify.failed("Vui long luu cau hinh gia truoc khi ap dung cho toan bo variant.");
      return;
    }

    setApplyAllSummary(null);

    try {
      const currentVariantRes = await productVariantsApi.getById(numericVariantId);
      const productId = getProductId(currentVariantRes?.data);
      if (productId <= 0) {
        throw new Error("Khong xac dinh duoc ProductID cua variant hien tai.");
      }

      const variantListRes = await productVariantsApi.getAll(productId);
      const allVariants = Array.isArray(variantListRes?.data) ? variantListRes.data : [];
      const targetVariantIds = allVariants
        .filter((row) => getVariantStatus(row) === VARIANT_STATUS.ACTIVE)
        .map((row) => getVariantId(row))
        .filter((id) => id > 0 && id !== numericVariantId);

      if (targetVariantIds.length === 0) {
        setApplyAllSummary({
          targetCount: 0,
          successCount: 0,
          failedCount: 0,
          failures: [],
        });
        notify.success("Khong co variant active nao de ap dung.");
        return;
      }

      const confirmed = window.confirm(
        `Ap dung cau hinh gia vua luu cho ${targetVariantIds.length} variant active trong cung product?`
      );
      if (!confirmed) return;

      setIsApplyingAll(true);

      const failures = [];
      let successCount = 0;

      for (const targetVariantId of targetVariantIds) {
        try {
          await variantPricesApi.create({
            ...latestSavedPayload,
            variantId: targetVariantId,
          });
          successCount += 1;
        } catch (error) {
          failures.push({
            variantId: targetVariantId,
            message: getErrorMessage(error),
          });
        }
      }

      const summary = {
        targetCount: targetVariantIds.length,
        successCount,
        failedCount: failures.length,
        failures,
      };
      setApplyAllSummary(summary);

      if (summary.failedCount > 0) {
        notify.failed(
          `Da ap dung cho ${summary.successCount}/${summary.targetCount} variant. ${summary.failedCount} variant loi.`
        );
      } else {
        notify.success(`Da ap dung thanh cong cho ${summary.successCount} variant.`);
      }
    } catch (error) {
      notify.failed(getErrorMessage(error));
    } finally {
      setIsApplyingAll(false);
    }
  };

  const previewBasePrice = formData.price;
  const previewDiscountHard = formData.discountPrice;
  const previewAfterHardDiscount = Math.max(0, previewBasePrice - previewDiscountHard);

  if (!hasValidVariant) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        basePath="/admin-dashboard"
      />

      <main className="flex-1 p-6 transition-all duration-300">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 flex flex-col gap-3">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(`/variants/${numericVariantId}/option-values`)}
                className="text-gray-500 hover:text-indigo-600"
              >
                <ArrowBackIcon /> Quay lai
              </button>
              <h1 className="text-2xl font-bold text-gray-800">
                Thiet lap gia cho Bien the <span className="text-indigo-600">#{numericVariantId}</span>
              </h1>
            </div>

            <p className="text-sm text-slate-600">
              {hasOptionValueContext ? (
                <>
                  Ngu canh OptionValue:{" "}
                  <span className="font-mono font-semibold text-cyan-700">#{optionalValueId}</span>
                </>
              ) : (
                <>Chua chon OptionValue. Ban co the thiet lap gia truoc, tao option sau.</>
              )}
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  hasOptionValueContext &&
                  navigate(`/variants/${numericVariantId}/images?${contextQuery}`)
                }
                disabled={!hasOptionValueContext}
                className="inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50 transition disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-white"
              >
                <ImageIcon sx={{ fontSize: 18 }} />
                Anh
              </button>

              <button
                type="button"
                onClick={() => navigate(`/variants/${numericVariantId}/option-values`)}
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-200 bg-white px-3 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-50 transition"
              >
                <OptionValueIcon sx={{ fontSize: 18 }} />
                OptionValue
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
            <div className="lg:col-span-2">
              <Card className="shadow-lg rounded-xl border-0 overflow-hidden">
                <div className="bg-indigo-600 p-4 text-white font-bold flex items-center gap-2">
                  <MoneyIcon /> Cau hinh gia niem yet
                </div>

                <CardContent className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <TextField
                      label="Gia goc"
                      name="price"
                      fullWidth
                      value={formData.price}
                      onChange={handleChange}
                      error={!!errors.price}
                      helperText={errors.price || "Nhap 10000 se hien thi 10.000"}
                      InputProps={{
                        inputComponent: NumericFormatCustom,
                        endAdornment: <span className="text-gray-400 text-xs font-bold">VND</span>,
                      }}
                    />

                    <TextField
                      label="Discount hard"
                      name="discountPrice"
                      fullWidth
                      value={formData.discountPrice}
                      onChange={handleChange}
                      error={!!errors.discountPrice}
                      helperText={errors.discountPrice || "So tien giam truc tiep"}
                      InputProps={{
                        inputComponent: NumericFormatCustom,
                        endAdornment: <span className="text-gray-400 text-xs font-bold">VND</span>,
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <TextField
                      label="Valid from"
                      name="validFrom"
                      type="datetime-local"
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      value={formData.validFrom}
                      onChange={handleChange}
                      error={!!(errors.validFrom || errors.timeRange)}
                      helperText={errors.validFrom || errors.timeRange || "De trong -> tu dung thoi diem hien tai"}
                    />

                    <TextField
                      label="Valid to"
                      name="validTo"
                      type="datetime-local"
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      value={formData.validTo}
                      onChange={handleChange}
                      error={!!(errors.validTo || errors.timeRange)}
                      helperText={
                        errors.validTo ||
                        errors.timeRange ||
                        "De trong -> tu +6 thang, hoac +1 nam neu bo trong ca hai moc"
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <TextField select label="Status" name="status" fullWidth value={formData.status} onChange={handleChange}>
                      <MenuItem value={PRICE_STATUS.ACTIVE}>Active</MenuItem>
                      <MenuItem value={PRICE_STATUS.INACTIVE}>Inactive</MenuItem>
                    </TextField>

                    <TextField label="Currency" name="currency" fullWidth value={formData.currency} disabled />
                  </div>

                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    onClick={handleSubmitSafe}
                    disabled={loading}
                    startIcon={<SaveIcon />}
                    className="bg-indigo-600 hover:bg-indigo-700 py-3 text-lg font-bold shadow-md"
                  >
                    {loading ? "Dang xu ly..." : "Luu cau hinh moi"}
                  </Button>

                  <Button
                    variant="outlined"
                    size="large"
                    fullWidth
                    onClick={handleApplyPriceToAllVariants}
                    disabled={loading || isApplyingAll || !latestSavedPayload}
                    className="border-indigo-300 text-indigo-700 hover:border-indigo-500 hover:bg-indigo-50"
                  >
                    {isApplyingAll
                      ? "Dang ap dung gia cho toan bo variant..."
                      : "Ap dung gia da luu cho toan bo variant"}
                  </Button>

                  {!latestSavedPayload && (
                    <p className="text-xs text-slate-500">
                      Vui long luu cau hinh gia truoc khi ap dung cho toan bo variant.
                    </p>
                  )}

                  {applyAllSummary && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                      <p className="font-semibold text-slate-700">
                        Ket qua ap dung: {applyAllSummary.successCount}/{applyAllSummary.targetCount} thanh cong
                      </p>
                      {applyAllSummary.failedCount > 0 && (
                        <p className="mt-1 text-rose-600">
                          {applyAllSummary.failedCount} variant loi (da bo qua).
                        </p>
                      )}
                      {applyAllSummary.failedCount > 0 && (
                        <ul className="mt-2 max-h-32 list-disc space-y-1 overflow-y-auto pl-5 text-xs text-slate-600">
                          {applyAllSummary.failures.map((fail) => (
                            <li key={`fail-${fail.variantId}`}>
                              Variant #{fail.variantId}: {fail.message}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-6 space-y-6">
                <Card className="shadow-md rounded-xl border border-indigo-100">
                  <div className="bg-white p-4 border-b border-gray-100 font-bold text-gray-700 flex justify-between items-center">
                    <span>Xem truoc tinh gia</span>
                    <Chip label="Real-time" size="small" color="primary" variant="outlined" />
                  </div>

                  <CardContent className="p-0">
                    <div className="p-4 border-b border-dashed border-gray-200">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-500">Gia goc</span>
                        <span className="font-medium text-lg text-gray-800 line-through decoration-gray-400">
                          {formatCurrency(previewBasePrice)}
                        </span>
                      </div>

                      <div className="flex justify-between items-center bg-red-50 p-2 rounded text-red-700">
                        <span className="flex items-center gap-1 text-sm font-bold">
                          <DiscountIcon fontSize="small" /> Discount hard
                        </span>
                        <span className="font-bold">- {formatCurrency(previewDiscountHard)}</span>
                      </div>
                    </div>

                    <div className="p-4 bg-indigo-50">
                      <div className="flex justify-between items-center">
                        <span className="text-indigo-800 font-medium">Final base price</span>
                        <span className="font-bold text-xl text-indigo-700">{formatCurrency(previewAfterHardDiscount)}</span>
                      </div>
                    </div>

                    <div className="p-4 border-t border-gray-100 text-xs text-gray-500 bg-gray-50">
                      <p className="flex items-center gap-1 mb-1">
                        <CalendarIcon fontSize="inherit" /> Start: <b>{formatDateDisplay(resolvedWindow.finalValidFrom)}</b>
                      </p>
                      <p className="flex items-center gap-1">
                        <CalendarIcon fontSize="inherit" /> End: <b>{formatDateDisplay(resolvedWindow.finalValidTo)}</b>
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {createdPriceId && (
                  <Fade in>
                    <Card className="shadow-xl rounded-xl border-2 border-amber-400 relative overflow-hidden">
                      <div className="absolute top-0 right-0 bg-amber-400 text-white text-xs px-2 py-1 font-bold rounded-bl-lg">
                        USER RANK PREVIEW
                      </div>
                      <CardContent className="p-5">
                        <Typography variant="h6" className="text-gray-800 font-bold mb-2 flex items-center gap-2">
                          <CalculateIcon className="text-amber-500" /> Gia khach nhin thay
                        </Typography>
                        <div className="text-center">
                          <div className="text-4xl font-extrabold text-green-600 mt-2 tracking-tight">
                            {calculatedData ? formatCurrency(calculatedData.price) : "..."}
                          </div>
                          {calculatedData?.appliedRank && (
                            <div className="mt-2 text-sm font-semibold text-amber-700">
                              Rank ap dung: {calculatedData.appliedRank}
                            </div>
                          )}
                        </div>

                        <div className="mt-4 border-t border-gray-100 pt-4">
                          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                            Bang gia theo rank
                          </p>
                          <div className="space-y-2">
                            {RANK_PREVIEW.map((rankMeta) => {
                              const row = rankPricePreview?.[rankMeta.value];
                              return (
                                <div
                                  key={rankMeta.value}
                                  className={`rounded-lg border px-3 py-2 ${rankMeta.bg}`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={`text-sm font-semibold ${rankMeta.color}`}>
                                      {rankMeta.label}
                                    </span>
                                    <span className="text-sm font-bold text-gray-900">
                                      {loadingRankPreview
                                        ? "..."
                                        : row?.price != null
                                        ? formatCurrency(row.price)
                                        : "Khong co du lieu"}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Fade>
                )}
              </div>
            </div>
          </div>

          <Card className="shadow-xl rounded-2xl border border-gray-200 overflow-hidden mb-10">
            <div className="bg-white p-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-bold text-xl text-gray-800 flex items-center gap-2">
                <HistoryIcon className="text-indigo-600" />
                Lich su va ke hoach gia
              </h3>
              <span className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full font-medium">
                {priceHistory ? priceHistory.length : 0} ban ghi
              </span>
            </div>

            <TableContainer component={Paper} elevation={0}>
              <Table sx={{ minWidth: 650 }} aria-label="price history table">
                <TableHead className="bg-gray-50">
                  <TableRow>
                    <TableCell className="font-bold text-gray-600">ID</TableCell>
                    <TableCell className="font-bold text-gray-600">Thoi gian ap dung</TableCell>
                    <TableCell align="right" className="font-bold text-gray-600">Gia goc</TableCell>
                    <TableCell align="right" className="font-bold text-gray-600">Giam gia</TableCell>
                    <TableCell align="right" className="font-bold text-gray-600">Gia ban (Base)</TableCell>
                    <TableCell align="center" className="font-bold text-gray-600">Trang thai</TableCell>
                    <TableCell align="right" className="font-bold text-gray-600">Hanh dong</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {!priceHistory || priceHistory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" className="py-8 text-gray-400 italic">
                        Chua co cau hinh gia nao cho bien the nay.
                      </TableCell>
                    </TableRow>
                  ) : (
                    priceHistory.map((row) => {
                      const statusInfo = getPriceStatus(row.validFrom, row.validTo, row.status);
                      const sellPrice = row.price - row.discountPrice;

                      return (
                        <TableRow key={row.id} className="hover:bg-indigo-50/30 transition-colors">
                          <TableCell component="th" scope="row" className="font-mono text-xs text-gray-500">
                            #{row.id}
                          </TableCell>

                          <TableCell>
                            <div className="flex flex-col text-sm">
                              <span className="flex items-center gap-1 text-gray-700">
                                <TimeIcon fontSize="inherit" className="text-green-600" />
                                Tu: {formatDateDisplay(row.validFrom)}
                              </span>
                              <span className="flex items-center gap-1 text-gray-700 mt-1">
                                <TimeIcon fontSize="inherit" className="text-red-500" />
                                Den: {formatDateDisplay(row.validTo)}
                              </span>
                            </div>
                          </TableCell>

                          <TableCell align="right" className="text-gray-500 line-through">
                            {formatCurrency(row.price)}
                          </TableCell>

                          <TableCell align="right" className="text-red-500 font-medium">
                            - {formatCurrency(row.discountPrice)}
                          </TableCell>

                          <TableCell align="right" className="font-bold text-indigo-700 text-lg">
                            {formatCurrency(sellPrice < 0 ? 0 : sellPrice)}
                          </TableCell>

                          <TableCell align="center">
                            <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.bg}`}>
                              {statusInfo.label}
                            </div>
                          </TableCell>

                          <TableCell align="right">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() =>
                                deletePrice(
                                  row.id,
                                  numericVariantId,
                                  hasOptionValueContext ? optionalValueId : null
                                )
                              }
                              title="Xoa cau hinh nay"
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default VariantPriceManager;
