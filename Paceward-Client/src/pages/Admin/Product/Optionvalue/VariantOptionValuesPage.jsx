import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, IconButton, Tooltip } from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  AttachMoney as PriceIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  Menu as MenuIcon,
  Tune as OptionValueIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";

import Sidebar from "../../../../components/navigation/Sidebar";
import { useAuth } from "../../../../Context/AuthProvider";
import optionalValuesApi from "../../../../api/Product/optionalValues";
import { createVariantImage, getImagesByVariantId } from "../../../../api/Product/variantImages";
import productVariantsApi from "../../../../api/Product/productVariants";
import variantOptionValuesApi from "../../../../api/Product/variantOptionValues";
import variantPricesApi from "../../../../api/Product/variantPrices";
import useVariantOptionValues from "../../../../hooks/useVariantOptionValues";
import { PRICE_STATUS, VARIANT_STATUS } from "../../../../constrants/status";

const API_HOST = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const COLOR_OPTION_VALUES = [
  { key: "black", label: "Đen", hex: "#111827", aliases: ["den"] },
  { key: "white", label: "Trắng", hex: "#F9FAFB", aliases: ["trang"] },
  { key: "red", label: "Đỏ", hex: "#DC2626", aliases: ["do"] },
  { key: "blue", label: "Xanh dương", hex: "#2563EB", aliases: ["xanh duong"] },
  { key: "green", label: "Xanh lá", hex: "#16A34A", aliases: ["xanh la"] },
  { key: "yellow", label: "Vàng", hex: "#EAB308", aliases: ["vang"] },
  { key: "pink", label: "Hồng", hex: "#EC4899", aliases: ["hong"] },
  { key: "gray", label: "Xám", hex: "#6B7280", aliases: ["xam"] },
  { key: "orange", label: "Cam", hex: "#F97316", aliases: ["cam"] },
  { key: "purple", label: "Tím", hex: "#7C3AED", aliases: ["tim"] },
  { key: "brown", label: "Nâu", hex: "#92400E", aliases: ["nau"] },
  { key: "beige", label: "Be", hex: "#D6D3D1", aliases: ["be"] },
  { key: "teal", label: "Xanh ngọc", hex: "#14B8A6", aliases: ["xanh ngoc"] },
  { key: "navy", label: "Xanh navy", hex: "#1E3A8A", aliases: ["xanh navy"] },
  { key: "silver", label: "Bạc", hex: "#94A3B8", aliases: ["bac"] },
  { key: "gold", label: "Vàng gold", hex: "#CA8A04", aliases: ["vang gold"] },
  { key: "maroon", label: "Đỏ đô", hex: "#991B1B", aliases: ["do do"] },
  { key: "olive", label: "Xanh rêu", hex: "#3F6212", aliases: ["xanh reu"] },
  { key: "pastel-pink", label: "Hồng pastel", hex: "#F9A8D4", aliases: ["hong pastel"] },
  { key: "lavender", label: "Tím lavender", hex: "#C4B5FD", aliases: ["tim lavender"] },
  { key: "mint", label: "Xanh mint", hex: "#6EE7B7", aliases: ["xanh mint"] },
  { key: "cyan", label: "Xanh cyan", hex: "#06B6D4", aliases: ["xanh cyan"] },
  { key: "charcoal", label: "Than chì", hex: "#374151", aliases: ["than chi"] },
  { key: "cream", label: "Kem", hex: "#FEF3C7", aliases: ["kem"] },
];
const DEFAULT_COLOR_OPTION_TYPE_ID = 2;
const parsePositiveInt = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
};
const normalizeText = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0111/g, "d");
const getOptionalValueId = (row) => Number(row?.id ?? row?.Id ?? 0);
const getOptionalValueLabel = (row) => String(row?.value ?? row?.Value ?? "").trim();
const getOptionalValueOptionTypeId = (row) => Number(row?.optionTypeId ?? row?.OptionTypeId ?? 0);
const getImageOptionalValueId = (row) => Number(row?.optionalValueId ?? row?.OptionalValueId ?? 0);
const getImageVariantId = (row) => Number(row?.variantId ?? row?.VariantId ?? 0);
const getImageSortOrder = (row) => Number(row?.sortOrder ?? row?.SortOrder ?? 0);
const getImageUrl = (row) => String(row?.url ?? row?.Url ?? "").trim();
const getVariantOptionalValueId = (row) => Number(row?.optionalValueId ?? row?.OptionalValueId ?? 0);
const getVariantId = (row) => Number(row?.variantId ?? row?.VariantId ?? 0);
const getProductVariantId = (row) => Number(row?.id ?? row?.Id ?? row?.variantId ?? row?.VariantId ?? 0);
const getVariantName = (row) => String(row?.variantName ?? row?.VariantName ?? "").trim();
const getVariantSku = (row) => String(row?.sku ?? row?.SKU ?? "").trim();
const getVariantDisplayLabel = (row) => {
  const id = getProductVariantId(row);
  const variantName = getVariantName(row);
  const sku = getVariantSku(row);
  if (variantName && sku) return `#${id} - ${variantName} (${sku})`;
  if (variantName) return `#${id} - ${variantName}`;
  if (sku) return `#${id} - ${sku}`;
  return `#${id}`;
};
const getVariantOptionValueEntityId = (row) => Number(row?.id ?? row?.Id ?? 0);
const getProductId = (row) => Number(row?.productId ?? row?.ProductId ?? row?.productID ?? row?.ProductID ?? 0);
const getVariantStatus = (row) => Number(row?.status ?? row?.Status ?? VARIANT_STATUS.INACTIVE);
const getPriceStatus = (row) => Number(row?.status ?? row?.Status ?? PRICE_STATUS.INACTIVE);
const getPriceAmount = (row) => Number(row?.price ?? row?.Price ?? 0);
const getPriceDiscount = (row) => Number(row?.discountPrice ?? row?.DiscountPrice ?? 0);
const getPriceCurrency = (row) => String(row?.currency ?? row?.Currency ?? "VND").trim() || "VND";
const getPriceValidFrom = (row) => row?.validFrom ?? row?.ValidFrom ?? null;
const getPriceValidTo = (row) => row?.validTo ?? row?.ValidTo ?? null;
const normalizeCurrency = (value) => String(value || "VND").trim().toUpperCase() || "VND";
const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || "Lỗi không xác định";
const isDuplicateMessage = (message) => {
  const text = normalizeText(message);
  return text.includes("ton tai") || text.includes("trung");
};
const isPriceConflictMessage = (message) => {
  const text = normalizeText(message);
  return text.includes("khoang thoi gian") || (text.includes("thoi gian") && text.includes("trung"));
};
const isUnexpectedServerMessage = (message) =>
  normalizeText(message).includes("unexpected error occurred");
const toAbsoluteImageUrl = (url) => {
  if (!url) return "";
  return url.startsWith("http") ? url : `${API_HOST}/${url.replace(/^\/+/, "")}`;
};
const toDateOrFallback = (value, fallback) => {
  const parsed = value ? new Date(value) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) return parsed;
  return new Date(fallback);
};
const sortByRecentValidFrom = (a, b) =>
  toDateOrFallback(getPriceValidFrom(b), "1970-01-01").getTime() -
  toDateOrFallback(getPriceValidFrom(a), "1970-01-01").getTime();
const addMonths = (date, count) => {
  const next = new Date(date);
  next.setMonth(next.getMonth() + count);
  return next;
};
const hasOverlappingActivePriceRange = (rows = [], currency, fromDate, toDate) => {
  const from = toDateOrFallback(fromDate, "1970-01-01");
  const to = toDateOrFallback(toDate, "2099-12-31");
  const targetCurrency = normalizeCurrency(currency);
  return (rows || []).some((row) => {
    if (getPriceStatus(row) !== PRICE_STATUS.ACTIVE) return false;
    if (normalizeCurrency(getPriceCurrency(row)) !== targetCurrency) return false;
    const rowFrom = toDateOrFallback(getPriceValidFrom(row), "1970-01-01");
    const rowTo = toDateOrFallback(getPriceValidTo(row), "2099-12-31");
    return rowFrom < to && rowTo > from;
  });
};
const getActivePriceRow = (rows = []) => {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const now = new Date();
  const isWithinRange = (row) => {
    const from = toDateOrFallback(getPriceValidFrom(row), "1970-01-01");
    const to = toDateOrFallback(getPriceValidTo(row), "2099-12-31");
    return now >= from && now <= to;
  };
  const activeRows = rows
    .filter((row) => getPriceStatus(row) === PRICE_STATUS.ACTIVE && isWithinRange(row))
    .sort(sortByRecentValidFrom);
  if (activeRows.length > 0) return activeRows[0];
  return null;
};

const VariantOptionValuesPage = () => {
  const { variantId: routeVariantId } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("products");

  const {
    setVariantId,
    items,
    isLoading,
    error,
    refreshByVariantId,
    create,
    deleteById,
    deleteByCompositeKey,
  } = useVariantOptionValues(null);

  const numericVariantId = useMemo(() => parsePositiveInt(routeVariantId, 0), [routeVariantId]);
  const [optionalValues, setOptionalValues] = useState([]);
  const [variantImages, setVariantImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);
  const [colorOptionTypeId, setColorOptionTypeId] = useState(DEFAULT_COLOR_OPTION_TYPE_ID);
  const [selectedColorKeys, setSelectedColorKeys] = useState([]);
  const [selectedColorFileByKey, setSelectedColorFileByKey] = useState({});
  const [selectedColorPreviewByKey, setSelectedColorPreviewByKey] = useState({});
  const [activeProductVariants, setActiveProductVariants] = useState([]);
  const [isVariantListLoading, setIsVariantListLoading] = useState(false);
  const [bulkTargetVariantIdsByColorKey, setBulkTargetVariantIdsByColorKey] = useState({});
  const [uiError, setUiError] = useState("");
  const [uiMessage, setUiMessage] = useState("");
  const [bulkSummary, setBulkSummary] = useState(null);
  const token = auth?.accessToken;
  const previewMapRef = useRef({});

  const colorByKey = useMemo(() => {
    const map = new Map();
    for (const color of COLOR_OPTION_VALUES) map.set(color.key, color);
    return map;
  }, []);
  const colorByNormalizedName = useMemo(() => {
    const map = new Map();
    for (const color of COLOR_OPTION_VALUES) {
      const names = [color.label, ...(color.aliases || [])];
      for (const name of names) map.set(normalizeText(name), color);
    }
    return map;
  }, []);
  const optionalValueById = useMemo(() => {
    const map = new Map();
    for (const row of optionalValues || []) {
      const id = getOptionalValueId(row);
      if (id > 0) map.set(id, row);
    }
    return map;
  }, [optionalValues]);
  const linkedOptionValueIdSet = useMemo(() => {
    const set = new Set();
    for (const x of items || []) {
      const id = getVariantOptionalValueId(x);
      if (id > 0) set.add(id);
    }
    return set;
  }, [items]);

  const linkedColorNameSet = useMemo(() => {
    const set = new Set();
    for (const id of linkedOptionValueIdSet) {
      const row = optionalValueById.get(id);
      if (!row) continue;
      const colorName = normalizeText(getOptionalValueLabel(row));
      if (colorName) set.add(colorName);
    }
    return set;
  }, [linkedOptionValueIdSet, optionalValueById]);
  const activeProductVariantIds = useMemo(
    () =>
      [
        ...new Set(
          (activeProductVariants || [])
            .map((row) => getProductVariantId(row))
            .filter((id) => id > 0)
        ),
      ],
    [activeProductVariants]
  );
  const hasAnyBulkTarget = useMemo(
    () =>
      selectedColorKeys.some(
        (colorKey) => (bulkTargetVariantIdsByColorKey[colorKey] || []).length > 0
      ),
    [bulkTargetVariantIdsByColorKey, selectedColorKeys]
  );
  const imageByOptionalValueId = useMemo(() => {
    const map = new Map();
    for (const row of variantImages || []) {
      if (getImageVariantId(row) !== numericVariantId) continue;
      const optionalValueId = getImageOptionalValueId(row);
      const rawUrl = getImageUrl(row);
      if (optionalValueId <= 0 || !rawUrl) continue;
      const sortOrder = getImageSortOrder(row);
      const current = map.get(optionalValueId);
      if (!current || sortOrder < current.sortOrder) {
        map.set(optionalValueId, { rawUrl, sortOrder });
      }
    }
    return map;
  }, [numericVariantId, variantImages]);

  const missingImageColorLabels = useMemo(
    () => selectedColorKeys.filter((k) => !selectedColorFileByKey[k]).map((k) => colorByKey.get(k)?.label).filter(Boolean),
    [colorByKey, selectedColorFileByKey, selectedColorKeys]
  );
  const firstLinkedOptionalValueId = useMemo(() => {
    for (const row of items || []) {
      const optionalValueId = getVariantOptionalValueId(row);
      if (optionalValueId > 0) return optionalValueId;
    }
    return 0;
  }, [items]);
  const quickPriceManagerUrl = useMemo(() => {
    if (firstLinkedOptionalValueId > 0) {
      return `/variants/${numericVariantId}/price-manager?from=option-values&optionalValueId=${firstLinkedOptionalValueId}`;
    }
    return `/variants/${numericVariantId}/price-manager`;
  }, [firstLinkedOptionalValueId, numericVariantId]);

  const revokeObjectUrl = useCallback((url) => {
    if (!url) return;
    try {
      URL.revokeObjectURL(url);
    } catch {
      // no-op
    }
  }, []);
  const clearSelection = useCallback(() => {
    setSelectedColorKeys([]);
    setSelectedColorFileByKey({});
    setBulkTargetVariantIdsByColorKey({});
    setBulkSummary(null);
    setSelectedColorPreviewByKey((prev) => {
      Object.values(prev).forEach((url) => revokeObjectUrl(url));
      return {};
    });
  }, [revokeObjectUrl]);

  const loadOptionalValues = useCallback(async () => {
    if (!token) return [];
    const res = await optionalValuesApi.getAll(token);
    const list = Array.isArray(res?.data) ? res.data : [];
    setOptionalValues(list);
    const detected = list.find((x) => colorByNormalizedName.has(normalizeText(getOptionalValueLabel(x))));
    if (detected) {
      const detectedTypeId = getOptionalValueOptionTypeId(detected);
      if (detectedTypeId > 0) setColorOptionTypeId(detectedTypeId);
    }
    return list;
  }, [colorByNormalizedName, token]);
  const loadActiveProductVariants = useCallback(async () => {
    if (!numericVariantId) {
      setActiveProductVariants([]);
      return [];
    }

    setIsVariantListLoading(true);
    try {
      const currentVariantRes = await productVariantsApi.getById(numericVariantId);
      const productId = getProductId(currentVariantRes?.data);
      if (productId <= 0) {
        setActiveProductVariants([]);
        return [];
      }

      const variantListRes = await productVariantsApi.getAll(productId);
      const allVariants = Array.isArray(variantListRes?.data) ? variantListRes.data : [];
      const activeVariants = allVariants.filter(
        (row) =>
          getVariantStatus(row) === VARIANT_STATUS.ACTIVE && getProductVariantId(row) > 0
      );

      setActiveProductVariants(activeVariants);
      return activeVariants;
    } finally {
      setIsVariantListLoading(false);
    }
  }, [numericVariantId]);
  const loadVariantImages = useCallback(async () => {
    if (!numericVariantId) {
      setVariantImages([]);
      return [];
    }
    const list = await getImagesByVariantId(numericVariantId);
    const finalList = Array.isArray(list)
      ? list.filter((row) => getImageVariantId(row) === numericVariantId)
      : [];
    setVariantImages(finalList);
    return finalList;
  }, [numericVariantId]);

  useEffect(() => {
    previewMapRef.current = selectedColorPreviewByKey;
  }, [selectedColorPreviewByKey]);

  useEffect(
    () => () => {
      Object.values(previewMapRef.current).forEach((url) => revokeObjectUrl(url));
    },
    [revokeObjectUrl]
  );

  useEffect(() => {
    if (numericVariantId <= 0) return;
    setVariantId(numericVariantId);
    clearSelection();
  }, [clearSelection, numericVariantId, setVariantId]);

  useEffect(() => {
    loadOptionalValues().catch(() => setUiError("Không tải được danh sách màu."));
  }, [loadOptionalValues]);

  useEffect(() => {
    loadVariantImages().catch(() => setUiError("Không tải được danh sách ảnh màu."));
  }, [loadVariantImages]);

  useEffect(() => {
    loadActiveProductVariants().catch(() =>
      setUiError("Không tải được danh sách biến thể đang hoạt động của sản phẩm.")
    );
  }, [loadActiveProductVariants]);

  useEffect(() => {
    setBulkTargetVariantIdsByColorKey((prev) => {
      const next = {};
      const activeVariantIdSet = new Set(activeProductVariantIds);
      for (const colorKey of selectedColorKeys) {
        const hasExisting = Object.prototype.hasOwnProperty.call(prev, colorKey);
        if (!hasExisting) {
          next[colorKey] = [...activeProductVariantIds];
          continue;
        }

        const filtered = (prev[colorKey] || [])
          .map((id) => Number(id))
          .filter((id) => activeVariantIdSet.has(id));
        next[colorKey] = [...new Set(filtered)];
      }
      return next;
    });
  }, [activeProductVariantIds, selectedColorKeys]);

  const toggleColorSelection = (colorKey) => {
    const color = colorByKey.get(colorKey);
    if (!color || linkedColorNameSet.has(normalizeText(color.label))) return;

    const isSelected = selectedColorKeys.includes(colorKey);
    if (isSelected) {
      setSelectedColorKeys((prev) => prev.filter((key) => key !== colorKey));
      setSelectedColorFileByKey((prev) => {
        const next = { ...prev };
        delete next[colorKey];
        return next;
      });
      setBulkTargetVariantIdsByColorKey((prev) => {
        const next = { ...prev };
        delete next[colorKey];
        return next;
      });
      setSelectedColorPreviewByKey((prev) => {
        const next = { ...prev };
        revokeObjectUrl(next[colorKey]);
        delete next[colorKey];
        return next;
      });
      return;
    }

    setSelectedColorKeys((prev) => [...prev, colorKey]);
    setBulkTargetVariantIdsByColorKey((prev) => ({
      ...prev,
      [colorKey]: [...activeProductVariantIds],
    }));
  };

  const handleSelectAllMissing = () => {
    const missingKeys = COLOR_OPTION_VALUES.filter(
      (color) => !linkedColorNameSet.has(normalizeText(color.label))
    ).map((color) => color.key);
    const missingSet = new Set(missingKeys);

    setSelectedColorKeys(missingKeys);

    setSelectedColorFileByKey((prev) => {
      const next = {};
      for (const [key, file] of Object.entries(prev)) {
        if (missingSet.has(key)) next[key] = file;
      }
      return next;
    });

    setSelectedColorPreviewByKey((prev) => {
      const next = {};
      for (const [key, url] of Object.entries(prev)) {
        if (missingSet.has(key)) next[key] = url;
        else revokeObjectUrl(url);
      }
      return next;
    });

    setBulkTargetVariantIdsByColorKey((prev) => {
      const next = {};
      const activeVariantIdSet = new Set(activeProductVariantIds);
      for (const key of missingKeys) {
        const current = Array.isArray(prev[key]) ? prev[key] : [];
        const filtered = current
          .map((id) => Number(id))
          .filter((id) => activeVariantIdSet.has(id));
        next[key] = filtered.length > 0 ? [...new Set(filtered)] : [...activeProductVariantIds];
      }
      return next;
    });
  };

  const handleColorFileChange = (colorKey, file) => {
    setSelectedColorFileByKey((prev) => {
      const next = { ...prev };
      if (file) next[colorKey] = file;
      else delete next[colorKey];
      return next;
    });

    setSelectedColorPreviewByKey((prev) => {
      const next = { ...prev };
      revokeObjectUrl(next[colorKey]);
      if (file) next[colorKey] = URL.createObjectURL(file);
      else delete next[colorKey];
      return next;
    });
  };

  const toggleBulkTargetVariantForColor = useCallback((colorKey, variantId) => {
    const numericId = Number(variantId);
    if (!numericId) return;

    setBulkTargetVariantIdsByColorKey((prev) => {
      const current = new Set((prev[colorKey] || []).map((id) => Number(id)));
      if (current.has(numericId)) current.delete(numericId);
      else current.add(numericId);

      return {
        ...prev,
        [colorKey]: [...current],
      };
    });
  }, []);

  const applyBulkTargetsToAllSelectedColors = useCallback(
    (variantIds) => {
      const normalized = [...new Set((variantIds || []).map((id) => Number(id)).filter((id) => id > 0))];
      setBulkTargetVariantIdsByColorKey((prev) => {
        const next = { ...prev };
        for (const colorKey of selectedColorKeys) {
          next[colorKey] = [...normalized];
        }
        return next;
      });
    },
    [selectedColorKeys]
  );

  const findOptionalValueByLabel = useCallback((list, optionTypeId, label) => {
    const target = normalizeText(label);
    return (list || []).find((row) => {
      if (getOptionalValueOptionTypeId(row) !== optionTypeId) return false;
      return normalizeText(getOptionalValueLabel(row)) === target;
    });
  }, []);

  const handleCreateSelected = async () => {
    if (!numericVariantId || !token) return;
    if (selectedColorKeys.length === 0) return;
    if (missingImageColorLabels.length > 0) {
      setUiError(`Thiếu ảnh cho: ${missingImageColorLabels.join(", ")}`);
      return;
    }
    if (colorOptionTypeId <= 0) {
      setUiError("Option Type ID không hợp lệ.");
      return;
    }

    const confirmed = window.confirm(
      `Xác nhận tạo và gán ${selectedColorKeys.length} màu cho biến thể #${numericVariantId}?`
    );
    if (!confirmed) return;

    setIsSubmitting(true);
    setUiError("");
    setUiMessage("Đang xử lý...");
    setBulkSummary(null);

    const failed = [];
    const createdLabels = [];

    try {
      let workingOptionalValues = await loadOptionalValues();
      if (!Array.isArray(workingOptionalValues)) workingOptionalValues = [];

      let sortSeed = Math.max(
        0,
        ...workingOptionalValues
          .filter((row) => getOptionalValueOptionTypeId(row) === colorOptionTypeId)
          .map((row) => Number(row?.sortOrder ?? row?.SortOrder ?? 0))
      );

      for (const colorKey of selectedColorKeys) {
        const color = colorByKey.get(colorKey);
        const file = selectedColorFileByKey[colorKey];
        if (!color || !file) continue;

        try {
          let optionalValue = findOptionalValueByLabel(
            workingOptionalValues,
            colorOptionTypeId,
            color.label
          );

          if (!optionalValue) {
            try {
              sortSeed += 1;
              const createOptionalValueResponse = await optionalValuesApi.create(
                {
                  optionTypeId: colorOptionTypeId,
                  value: color.label,
                  sortOrder: sortSeed,
                  price: 0,
                },
                token
              );
              optionalValue = createOptionalValueResponse?.data;
              if (optionalValue) {
                workingOptionalValues = [...workingOptionalValues, optionalValue];
                setOptionalValues(workingOptionalValues);
              }
            } catch (apiError) {
              const backendMessage = getErrorMessage(apiError);
              if (!isDuplicateMessage(backendMessage)) throw apiError;
              workingOptionalValues = await loadOptionalValues();
              optionalValue = findOptionalValueByLabel(
                workingOptionalValues,
                colorOptionTypeId,
                color.label
              );
              if (!optionalValue) throw apiError;
            }
          }

          const optionalValueId = getOptionalValueId(optionalValue);
          if (optionalValueId <= 0) {
            throw new Error(`Không lấy được OptionalValueId cho màu ${color.label}.`);
          }

          const linkResult = await create({
            variantId: numericVariantId,
            optionalValueId,
          });
          if (!linkResult?.success && !isDuplicateMessage(linkResult?.message || "")) {
            throw new Error(linkResult?.message || `Không thể gán màu ${color.label}.`);
          }

          await createVariantImage({
            variantId: numericVariantId,
            optionalValueId,
            imageFile: file,
            sortOrder: 0,
            descriptionImg: `Màu ${color.label}`,
          });

          createdLabels.push(color.label);
        } catch (itemError) {
          failed.push(`${color.label}: ${getErrorMessage(itemError)}`);
        }
      }

      await Promise.all([
        refreshByVariantId(numericVariantId),
        loadOptionalValues(),
        loadVariantImages(),
      ]);

      if (failed.length === 0) {
        setUiMessage(`Đã tạo và gán thành công ${createdLabels.length} màu.`);
        clearSelection();
      } else {
        const successPart = createdLabels.length > 0 ? `Đã thành công ${createdLabels.length} màu. ` : "";
        setUiMessage(successPart);
        setUiError(failed.join(" | "));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateSelectedForAllActiveVariants = async () => {
    if (!numericVariantId || !token) return;
    if (selectedColorKeys.length === 0) return;
    if (colorOptionTypeId <= 0) {
      setUiError("Option Type ID không hợp lệ.");
      return;
    }

    let workingActiveVariants = activeProductVariants;
    if (!Array.isArray(workingActiveVariants) || workingActiveVariants.length === 0) {
      workingActiveVariants = await loadActiveProductVariants();
    }

    const activeVariantIds = [
      ...new Set(
        (workingActiveVariants || [])
          .map((row) => getProductVariantId(row))
          .filter((id) => id > 0)
      ),
    ];

    if (activeVariantIds.length === 0) {
      setUiMessage("Không có biến thể đang hoạt động nào để áp dụng.");
      return;
    }

    const activeVariantIdSet = new Set(activeVariantIds);
    const targetVariantIdsByColor = new Map();
    const targetVariantIdUnion = new Set();
    for (const colorKey of selectedColorKeys) {
      const targetVariantIds = [
        ...new Set(
          (bulkTargetVariantIdsByColorKey[colorKey] || [])
            .map((id) => Number(id))
            .filter((id) => activeVariantIdSet.has(id))
        ),
      ];
      if (targetVariantIds.length === 0) continue;
      targetVariantIdsByColor.set(colorKey, targetVariantIds);
      targetVariantIds.forEach((id) => targetVariantIdUnion.add(id));
    }
    if (targetVariantIdUnion.size === 0) {
      setUiError("Chưa chọn biến thể đích cho các màu đã chọn.");
      return;
    }

    const confirmed = window.confirm(
      `Xác nhận tạo và gán ${selectedColorKeys.length} màu cho ${targetVariantIdUnion.size} biến thể đang hoạt động đã chọn?`
    );
    if (!confirmed) return;

    const makeCounter = () => ({ success: 0, skipped: 0, failed: 0 });
    const summary = {
      targetVariantCount: targetVariantIdUnion.size,
      colorCount: selectedColorKeys.length,
      link: makeCounter(),
      image: makeCounter(),
      price: makeCounter(),
      warnings: [],
      failures: [],
    };
    const pushFailure = (message) => {
      if (summary.failures.length < 50) summary.failures.push(message);
    };

    setIsBulkSubmitting(true);
    setUiError("");
    setUiMessage("Đang xử lý bulk...");
    setBulkSummary(null);

    try {
      const targetVariantIds = [...targetVariantIdUnion];
      if (targetVariantIds.length === 0) {
        setUiMessage("Không có biến thể đích nào được chọn.");
        setBulkSummary(summary);
        return;
      }

      for (const colorKey of selectedColorKeys) {
        const targetIds = targetVariantIdsByColor.get(colorKey) || [];
        if (targetIds.length === 0) {
          const color = colorByKey.get(colorKey);
          summary.warnings.push(`Màu ${color?.label || colorKey}: chưa chọn biến thể đích, đã bỏ qua.`);
        }
      }

      const variantIdsForRead = [...new Set([numericVariantId, ...targetVariantIds])];
      const linkSetByVariantId = new Map();
      const imageRowsByVariantId = new Map();
      const priceRowsByVariantId = new Map();
      await Promise.all(
        variantIdsForRead.map(async (variantId) => {
          const [linkRes, imageRows, priceRes] = await Promise.all([
            variantOptionValuesApi
              .getByVariantId(variantId, token)
              .catch(() => ({ data: [] })),
            getImagesByVariantId(variantId).catch(() => []),
            variantPricesApi
              .getAllByVariantId(variantId)
              .catch(() => ({ data: [] })),
          ]);

          const linkRows = Array.isArray(linkRes?.data) ? linkRes.data : [];
          const images = Array.isArray(imageRows)
            ? imageRows.filter((row) => getImageVariantId(row) === variantId)
            : [];
          const prices = Array.isArray(priceRes?.data) ? [...priceRes.data] : [];

          linkSetByVariantId.set(
            variantId,
            new Set(
              linkRows
                .map((row) => getVariantOptionalValueId(row))
                .filter((id) => id > 0)
            )
          );
          imageRowsByVariantId.set(variantId, images);
          priceRowsByVariantId.set(variantId, prices);
        })
      );

      let sourceActivePriceRow = getActivePriceRow(priceRowsByVariantId.get(numericVariantId) || []);
      if (!sourceActivePriceRow) {
        try {
          const sourcePriceRes = await variantPricesApi.getAllByVariantId(numericVariantId);
          const sourcePriceRows = Array.isArray(sourcePriceRes?.data) ? sourcePriceRes.data : [];
          priceRowsByVariantId.set(numericVariantId, sourcePriceRows);
          sourceActivePriceRow = getActivePriceRow(sourcePriceRows);
        } catch (error) {
          summary.warnings.push(`Không tải được giá nguồn: ${getErrorMessage(error)}`);
        }
      }

      let workingOptionalValues = await loadOptionalValues();
      if (!Array.isArray(workingOptionalValues)) workingOptionalValues = [];

      let sortSeed = Math.max(
        0,
        ...workingOptionalValues
          .filter((row) => getOptionalValueOptionTypeId(row) === colorOptionTypeId)
          .map((row) => Number(row?.sortOrder ?? row?.SortOrder ?? 0))
      );

      for (const colorKey of selectedColorKeys) {
        const color = colorByKey.get(colorKey);
        if (!color) continue;

        const targetVariantIdsForColor = targetVariantIdsByColor.get(colorKey) || [];
        if (targetVariantIdsForColor.length === 0) continue;

        let optionalValue = findOptionalValueByLabel(
          workingOptionalValues,
          colorOptionTypeId,
          color.label
        );

        if (!optionalValue) {
          try {
            sortSeed += 1;
            const createOptionalValueResponse = await optionalValuesApi.create(
              {
                optionTypeId: colorOptionTypeId,
                value: color.label,
                sortOrder: sortSeed,
                price: 0,
              },
              token
            );
            optionalValue = createOptionalValueResponse?.data;
            if (optionalValue) {
              workingOptionalValues = [...workingOptionalValues, optionalValue];
              setOptionalValues(workingOptionalValues);
            }
          } catch (apiError) {
            const backendMessage = getErrorMessage(apiError);
            if (!isDuplicateMessage(backendMessage)) {
              summary.link.failed += 1;
              pushFailure(`${color.label}: ${backendMessage}`);
              continue;
            }
            workingOptionalValues = await loadOptionalValues();
            optionalValue = findOptionalValueByLabel(
              workingOptionalValues,
              colorOptionTypeId,
              color.label
            );
          }
        }

        const optionalValueId = getOptionalValueId(optionalValue);
        if (optionalValueId <= 0) {
          summary.link.failed += 1;
          pushFailure(`${color.label}: Không lấy được OptionalValueId.`);
          continue;
        }

        let sharedImageUrl = "";
        const sourceImageRows = imageRowsByVariantId.get(numericVariantId) || [];
        const sourceImage = [...sourceImageRows]
          .filter((row) => getImageOptionalValueId(row) === optionalValueId)
          .sort((a, b) => getImageSortOrder(a) - getImageSortOrder(b))[0];
        sharedImageUrl = getImageUrl(sourceImage);
        if (!sharedImageUrl) {
          for (const variantId of variantIdsForRead) {
            if (variantId === numericVariantId) continue;
            const variantImageRows = imageRowsByVariantId.get(variantId) || [];
            const candidate = [...variantImageRows]
              .filter((row) => getImageOptionalValueId(row) === optionalValueId)
              .sort((a, b) => getImageSortOrder(a) - getImageSortOrder(b))[0];
            const candidateUrl = getImageUrl(candidate);
            if (candidateUrl) {
              sharedImageUrl = candidateUrl;
              break;
            }
          }
        }

        if (!sharedImageUrl) {
          const imageFile = selectedColorFileByKey[colorKey];
          if (!imageFile) {
            summary.image.failed += targetVariantIdsForColor.length;
            pushFailure(`${color.label}: Chưa có ảnh nguồn và chưa tải file.`);
            continue;
          }

          const currentLinkSet = linkSetByVariantId.get(numericVariantId) || new Set();
          if (!currentLinkSet.has(optionalValueId)) {
            try {
              await variantOptionValuesApi.create(
                { variantId: numericVariantId, optionalValueId },
                token
              );
              currentLinkSet.add(optionalValueId);
              linkSetByVariantId.set(numericVariantId, currentLinkSet);
              summary.link.success += 1;
            } catch (error) {
              const backendMessage = getErrorMessage(error);
              if (isDuplicateMessage(backendMessage) || error?.response?.status === 409) {
                summary.link.skipped += 1;
              } else {
                summary.link.failed += 1;
                pushFailure(`${color.label} - Biến thể #${numericVariantId}: ${backendMessage}`);
                continue;
              }
            }
          } else {
            summary.link.skipped += 1;
          }

          try {
            const uploaded = await createVariantImage({
              variantId: numericVariantId,
              optionalValueId,
              imageFile,
              sortOrder: 0,
              descriptionImg: `Màu ${color.label}`,
            });
            sharedImageUrl = getImageUrl(uploaded);
            if (!sharedImageUrl) {
              throw new Error("Không lấy được URL ảnh vừa tải lên.");
            }
            sourceImageRows.push(uploaded);
            imageRowsByVariantId.set(numericVariantId, sourceImageRows);
            summary.image.success += 1;
          } catch (error) {
            summary.image.failed += 1;
            pushFailure(`${color.label} - Ảnh nguồn: ${getErrorMessage(error)}`);
            continue;
          }
        }

        for (const variantId of targetVariantIdsForColor) {
          const linkSet = linkSetByVariantId.get(variantId) || new Set();
          if (linkSet.has(optionalValueId)) {
            summary.link.skipped += 1;
          } else {
            try {
              await variantOptionValuesApi.create({ variantId, optionalValueId }, token);
              linkSet.add(optionalValueId);
              linkSetByVariantId.set(variantId, linkSet);
              summary.link.success += 1;
            } catch (error) {
              const backendMessage = getErrorMessage(error);
              if (isDuplicateMessage(backendMessage) || error?.response?.status === 409) {
                summary.link.skipped += 1;
              } else {
                summary.link.failed += 1;
                pushFailure(`${color.label} - Liên kết biến thể #${variantId}: ${backendMessage}`);
                continue;
              }
            }
          }

          const imageRows = imageRowsByVariantId.get(variantId) || [];
          const hasImageForOption = imageRows.some(
            (row) => getImageOptionalValueId(row) === optionalValueId
          );
          if (hasImageForOption) {
            summary.image.skipped += 1;
            continue;
          }

          const maxSortOrder = Math.max(0, ...imageRows.map((row) => getImageSortOrder(row)));
          try {
            const createdImage = await createVariantImage({
              variantId,
              optionalValueId,
              url: sharedImageUrl,
              sortOrder: maxSortOrder + 1,
              descriptionImg: `Màu ${color.label}`,
            });
            imageRows.push(createdImage || { optionalValueId, url: sharedImageUrl });
            imageRowsByVariantId.set(variantId, imageRows);
            summary.image.success += 1;
          } catch (error) {
            const backendMessage = getErrorMessage(error);
            if (isDuplicateMessage(backendMessage) || error?.response?.status === 409) {
              summary.image.skipped += 1;
            } else {
              summary.image.failed += 1;
              pushFailure(`${color.label} - Ảnh biến thể #${variantId}: ${backendMessage}`);
            }
          }
        }
      }

      if (!sourceActivePriceRow) {
        summary.warnings.push("Biến thể nguồn chưa có giá đang hoạt động để sao chép.");
      } else {
        const now = new Date();
        const sourceValidFrom = getPriceValidFrom(sourceActivePriceRow);
        const sourceValidTo = getPriceValidTo(sourceActivePriceRow);
        const rawFrom = sourceValidFrom
          ? new Date(sourceValidFrom)
          : null;
        const rawTo = sourceValidTo
          ? new Date(sourceValidTo)
          : null;
        const adjustedFrom =
          rawFrom && !Number.isNaN(rawFrom.getTime()) && rawFrom > now ? rawFrom : now;
        let adjustedTo =
          rawTo && !Number.isNaN(rawTo.getTime()) ? rawTo : null;
        if (adjustedTo && adjustedTo <= adjustedFrom) {
          adjustedTo = new Date(adjustedFrom.getTime() + 60 * 60 * 1000);
        }
        const sourceCurrency = normalizeCurrency(getPriceCurrency(sourceActivePriceRow));
        const requestToForOverlap = adjustedTo || addMonths(adjustedFrom, 6);

        for (const variantId of targetVariantIds) {
          if (variantId === numericVariantId) continue;
          const existingPriceRows = priceRowsByVariantId.get(variantId) || [];
          if (
            hasOverlappingActivePriceRange(
              existingPriceRows,
              sourceCurrency,
              adjustedFrom,
              requestToForOverlap
            )
          ) {
            summary.price.skipped += 1;
            continue;
          }

          try {
            const createPriceResponse = await variantPricesApi.create({
              variantId,
              currency: sourceCurrency,
              price: getPriceAmount(sourceActivePriceRow),
              discountPrice: getPriceDiscount(sourceActivePriceRow),
              status: PRICE_STATUS.ACTIVE,
              validFrom: adjustedFrom.toISOString(),
              validTo: adjustedTo ? adjustedTo.toISOString() : null,
            });
            const createdPrice = createPriceResponse?.data;
            if (createdPrice) {
              existingPriceRows.push(createdPrice);
              priceRowsByVariantId.set(variantId, existingPriceRows);
            }
            summary.price.success += 1;
          } catch (error) {
            const backendMessage = getErrorMessage(error);
            if (
              error?.response?.status === 409 ||
              isDuplicateMessage(backendMessage) ||
              isPriceConflictMessage(backendMessage)
            ) {
              summary.price.skipped += 1;
            } else if (error?.response?.status >= 500 && isUnexpectedServerMessage(backendMessage)) {
              summary.price.skipped += 1;
              if (summary.warnings.length < 20) {
                summary.warnings.push(`Giá biến thể #${variantId}: Backend trả lời chung, đã bỏ qua.`);
              }
            } else {
              summary.price.failed += 1;
              pushFailure(`Giá biến thể #${variantId}: ${backendMessage}`);
            }
          }
        }
      }

      await Promise.all([
        refreshByVariantId(numericVariantId),
        loadOptionalValues(),
        loadVariantImages(),
      ]);

      const hasFailure =
        summary.link.failed > 0 ||
        summary.image.failed > 0 ||
        summary.price.failed > 0;

      if (!hasFailure) {
        setUiError("");
        setUiMessage(
          `Đã hoàn tất bulk cho ${summary.colorCount} màu trên ${summary.targetVariantCount} biến thể đang hoạt động đã chọn.`
        );
        clearSelection();
      } else {
        setUiMessage("");
        setUiError(
          `Đã xử lý bulk cho ${summary.targetVariantCount} biến thể đang hoạt động đã chọn, có mục bị lỗi. Xem tổng hợp bên dưới.`
        );
      }
      setBulkSummary(summary);
    } catch (error) {
      setUiError(getErrorMessage(error));
      setUiMessage("");
      setBulkSummary(null);
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm("Xác nhận xóa liên kết màu này?")) return;
    const entityId = getVariantOptionValueEntityId(row);
    const variantId = getVariantId(row);
    const optionalValueId = getVariantOptionalValueId(row);
    const result =
      entityId > 0
        ? await deleteById(entityId)
        : await deleteByCompositeKey(variantId, optionalValueId);

    if (!result?.success) {
      setUiError(result?.message || "Không thể xóa liên kết.");
      return;
    }
    setUiMessage("Đã xóa liên kết.");
    await Promise.all([refreshByVariantId(numericVariantId), loadVariantImages()]);
  };

  const getColorInfoByOptionValueId = useCallback(
    (id) => {
      const row = optionalValueById.get(Number(id));
      const label = getOptionalValueLabel(row) || `Option #${id}`;
      const matched = colorByNormalizedName.get(normalizeText(label));
      return { label, hex: matched?.hex || "#CBD5E1" };
    },
    [colorByNormalizedName, optionalValueById]
  );

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-sans">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        basePath="/admin-dashboard"
      />

      <main className="flex-1 w-full max-w-screen-2xl mx-auto transition-all duration-300">
        {/* Header Mobile */}
        <Box sx={{ display: { xs: "block", lg: "none" }, p: 2 }}>
          <IconButton onClick={() => setIsMobileOpen(true)} className="bg-white shadow-sm">
            <MenuIcon />
          </IconButton>
        </Box>

        <div className="p-4 lg:p-8">
          {/* Breadcrumb & Title */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center text-slate-500 hover:text-indigo-600 transition-colors text-sm font-semibold mb-2 group"
              >
                <ArrowBackIcon fontSize="small" className="mr-1 group-hover:-translate-x-1 transition-transform" />
                Quản lý biến thể
              </button>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Cấu hình màu sắc</h1>
              <p className="text-slate-500 mt-1">
                Gán màu và hình ảnh cho biến thể <span className="text-indigo-600 font-mono font-bold ml-1">#{numericVariantId}</span>
              </p>
            </div>
            
            <div className="flex gap-3">
               <button
                 type="button"
                 onClick={() => navigate(quickPriceManagerUrl)}
                 disabled={numericVariantId <= 0}
                 className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-4 py-2 text-xs font-bold text-amber-700 shadow-sm transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
               >
                 <PriceIcon sx={{ fontSize: 16 }} />
                 Thiết lập giá
               </button>
               <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Option Type ID</span>
                  <input
                    type="number"
                    value={colorOptionTypeId}
                    onChange={(e) => setColorOptionTypeId(parsePositiveInt(e.target.value, DEFAULT_COLOR_OPTION_TYPE_ID))}
                    className="w-12 text-center font-bold text-indigo-600 focus:outline-none"
                  />
               </div>
            </div>
          </div>

          {/* Notifications */}
          {(error || uiError || uiMessage) && (
            <div className={`mb-6 p-4 rounded-xl border-l-4 shadow-sm animate-in fade-in slide-in-from-top-2 ${
              uiMessage ? "bg-emerald-50 border-emerald-500 text-emerald-800" : "bg-rose-50 border-rose-500 text-rose-800"
            }`}>
              <div className="flex items-center gap-2 font-medium">
                {uiMessage ? <CheckCircleIcon fontSize="small" /> : null}
                {uiMessage || uiError || error}
              </div>
            </div>
          )}

          {/* Main Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left: Selector (5/12 columns) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-8">
                <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <OptionValueIcon className="text-indigo-500" />
                    Bảng chọn màu
                  </h3>
                  <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2.5 py-1 rounded-full">
                    Đã chọn: {selectedColorKeys.length}
                  </span>
                </div>

                <div className="p-6 space-y-6">
                  {/* Color Chips Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {COLOR_OPTION_VALUES.map((color) => {
                      const isLinked = linkedColorNameSet.has(normalizeText(color.label));
                      const isSelected = selectedColorKeys.includes(color.key);
                      return (
                        <button
                          key={color.key}
                          onClick={() => toggleColorSelection(color.key)}
                          disabled={isLinked}
                          className={`relative group flex items-center gap-2 p-2 rounded-xl border transition-all text-sm font-semibold ${
                            isLinked ? "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed" :
                            isSelected ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100" :
                            "bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/30"
                          }`}
                        >
                          <span 
                            className="w-4 h-4 rounded-full border border-black/10 shrink-0" 
                            style={{ backgroundColor: color.hex }}
                          />
                          <span className="truncate">{color.label}</span>
                          {isLinked && <div className="absolute inset-0 bg-white/40 rounded-xl" title="Đã có" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Upload Section */}
                  {selectedColorKeys.length > 0 && (
                    <div className="mt-8 space-y-4 animate-in zoom-in-95 duration-200">
                      <div className="flex items-center justify-between px-1">
                         <h4 className="text-sm font-bold text-slate-800">Tải ảnh theo màu</h4>
                         <p className="text-[11px] text-rose-500 font-bold">Yêu cầu tất cả màu phải có ảnh</p>
                      </div>
                      
                      <div className="grid gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {selectedColorKeys.map((key) => {
                          const color = colorByKey.get(key);
                          const file = selectedColorFileByKey[key];
                          const previewUrl = selectedColorPreviewByKey[key];
                          return (
                            <div key={key} className={`p-3 rounded-xl border-2 border-dashed transition-colors ${file ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200 bg-slate-50"}`}>
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 rounded-full" style={{backgroundColor: color?.hex}} />
                                  <span className="text-xs font-bold text-slate-700">{color?.label}</span>
                                </div>
                                {file && <span className="text-[10px] font-bold text-emerald-600 italic">Sẵn sàng</span>}
                              </div>
                              {previewUrl ? (
                                <img
                                  src={previewUrl}
                                  alt={`preview-${color?.label || key}`}
                                  className="w-full h-24 object-cover rounded-lg mb-2 border border-emerald-200"
                                />
                              ) : null}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleColorFileChange(key, e.target.files?.[0] || null)}
                                className="block w-full text-[11px] text-slate-500 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-white file:text-slate-700 file:shadow-sm cursor-pointer"
                              />
                              {file ? (
                                <p className="mt-2 text-[11px] text-emerald-700 truncate">{file.name}</p>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Bulk Target Mapping */}
                  {selectedColorKeys.length > 0 ? (
                    <div className="space-y-3 rounded-xl border border-teal-100 bg-teal-50/40 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-teal-800">Phạm vi bulk theo biến thể</p>
                          <p className="text-[11px] text-teal-700">
                            Chọn biến thể đích cho từng màu trước khi bấm bulk.
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => applyBulkTargetsToAllSelectedColors(activeProductVariantIds)}
                            disabled={isSubmitting || isBulkSubmitting || isVariantListLoading || activeProductVariantIds.length === 0}
                            className="rounded-lg border border-teal-200 bg-white px-2.5 py-1 text-[11px] font-bold text-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Chọn tất cả
                          </button>
                          <button
                            type="button"
                            onClick={() => applyBulkTargetsToAllSelectedColors([])}
                            disabled={isSubmitting || isBulkSubmitting}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Bỏ tất cả
                          </button>
                        </div>
                      </div>

                      {isVariantListLoading ? (
                        <p className="text-[11px] text-slate-500">Đang tải danh sách biến thể đang hoạt động...</p>
                      ) : activeProductVariants.length === 0 ? (
                        <p className="text-[11px] text-amber-700">
                          Không tìm thấy biến thể đang hoạt động nào của sản phẩm hiện tại.
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                          {selectedColorKeys.map((colorKey) => {
                            const color = colorByKey.get(colorKey);
                            const targetIds = (bulkTargetVariantIdsByColorKey[colorKey] || []).map((id) => Number(id));
                            const targetSet = new Set(targetIds);

                            return (
                              <div key={`bulk-target-${colorKey}`} className="rounded-lg border border-white/80 bg-white px-3 py-2">
                                <div className="mb-2 flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: color?.hex || "#94A3B8" }} />
                                    <span className="text-xs font-bold text-slate-700">{color?.label || colorKey}</span>
                                  </div>
                                  <span className="text-[10px] font-semibold text-slate-500">
                                    {targetSet.size}/{activeProductVariants.length} biến thể
                                  </span>
                                </div>
                                <div className="grid gap-1.5 sm:grid-cols-2">
                                  {activeProductVariants.map((variant) => {
                                    const variantId = getProductVariantId(variant);
                                    const checked = targetSet.has(variantId);
                                    return (
                                      <label
                                        key={`bulk-target-${colorKey}-${variantId}`}
                                        className={`flex cursor-pointer items-center gap-2 rounded-md border px-2 py-1 text-[11px] transition ${
                                          checked
                                            ? "border-teal-300 bg-teal-50 text-teal-800"
                                            : "border-slate-200 bg-white text-slate-600"
                                        }`}
                                      >
                                        <input
                                          type="checkbox"
                                          className="h-3.5 w-3.5 accent-teal-600"
                                          checked={checked}
                                          onChange={() => toggleBulkTargetVariantForColor(colorKey, variantId)}
                                          disabled={isSubmitting || isBulkSubmitting}
                                        />
                                        <span className="truncate">{getVariantDisplayLabel(variant)}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* Actions */}
                  <div className="flex flex-col gap-3 pt-4 border-t border-slate-100">
                    <div className="flex gap-2">
                      <button
                        onClick={handleSelectAllMissing}
                        disabled={isSubmitting || isBulkSubmitting}
                        className="flex-1 text-xs font-bold py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Chọn tất cả màu thiếu
                      </button>
                      <button
                        onClick={clearSelection}
                        disabled={isSubmitting || isBulkSubmitting}
                        className="px-4 py-2.5 text-xs font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Xóa lựa chọn đã chọn
                      </button>
                    </div>
                    <button
                      disabled={isSubmitting || isBulkSubmitting || isLoading || selectedColorKeys.length === 0 || missingImageColorLabels.length > 0}
                      onClick={handleCreateSelected}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all active:scale-[0.98]"
                    >
                      {isSubmitting ? "Đang xử lý..." : `Tạo và gán ${selectedColorKeys.length > 0 ? `${selectedColorKeys.length} màu` : ""}`}
                    </button>
                    <button
                      disabled={isSubmitting || isBulkSubmitting || isLoading || isVariantListLoading || selectedColorKeys.length === 0 || !hasAnyBulkTarget}
                      onClick={handleCreateSelectedForAllActiveVariants}
                      className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl font-bold shadow-lg shadow-teal-100 transition-all active:scale-[0.98]"
                    >
                      {isBulkSubmitting
                        ? "Đang bulk theo biến thể đã chọn..."
                        : "Tạo & gán theo biến thể đã chọn"}
                    </button>
                  </div>

                  {bulkSummary ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 space-y-2">
                      <p className="font-bold text-slate-800">
                        Tổng hợp bulk ({bulkSummary.targetVariantCount} biến thể đang hoạt động đã chọn, {bulkSummary.colorCount} màu)
                      </p>
                      <p>
                        Link: {bulkSummary.link.success} thành công | {bulkSummary.link.skipped} bỏ qua | {bulkSummary.link.failed} lỗi
                      </p>
                      <p>
                        Ảnh: {bulkSummary.image.success} thành công | {bulkSummary.image.skipped} bỏ qua | {bulkSummary.image.failed} lỗi
                      </p>
                      <p>
                        Giá: {bulkSummary.price.success} thành công | {bulkSummary.price.skipped} bỏ qua | {bulkSummary.price.failed} lỗi
                      </p>
                      {Array.isArray(bulkSummary?.warnings) && bulkSummary.warnings.length > 0 ? (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-800">
                          {bulkSummary.warnings.join(" | ")}
                        </div>
                      ) : null}
                      {Array.isArray(bulkSummary?.failures) && bulkSummary.failures.length > 0 ? (
                        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700 max-h-36 overflow-y-auto space-y-1">
                          {bulkSummary.failures.map((failure, idx) => (
                            <p key={`bulk-failure-${idx}`}>{failure}</p>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Right: List (7/12 columns) */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                   <h3 className="font-bold text-slate-800">Danh sách màu đã gán</h3>
                   <div className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">
                      Tổng số: {items?.length || 0}
                   </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 text-left">
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Thông tin màu</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Ảnh</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">ID</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {isLoading ? (
                         <tr><td colSpan="4" className="px-6 py-12 text-center text-slate-400 animate-pulse font-medium">Đang tải dữ liệu...</td></tr>
                      ) : items?.length === 0 ? (
                         <tr><td colSpan="4" className="px-6 py-12 text-center text-slate-400 italic">Chưa có dữ liệu liên kết.</td></tr>
                      ) : (
                        items.map((x, idx) => {
                          const optionalValueId = getVariantOptionalValueId(x);
                          const info = getColorInfoByOptionValueId(optionalValueId);
                          const imageInfo = imageByOptionalValueId.get(optionalValueId);
                          const imageUrl = toAbsoluteImageUrl(imageInfo?.rawUrl || "");
                          return (
                            <tr key={`${optionalValueId}-${idx}`} className="hover:bg-indigo-50/30 transition-colors group">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg shadow-sm border border-white" style={{backgroundColor: info.hex}} />
                                  <span className="font-bold text-slate-700">{info.label}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                {imageUrl ? (
                                  <img
                                    src={imageUrl}
                                    alt={info.label}
                                    className="w-14 h-14 object-cover rounded-lg border border-slate-200 inline-block"
                                  />
                                ) : (
                                  <div className="w-14 h-14 rounded-lg border border-dashed border-slate-300 inline-flex items-center justify-center text-[11px] text-slate-400">
                                    Chưa có
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <span className="bg-slate-100 text-slate-600 font-mono text-xs px-2 py-1 rounded">#{optionalValueId}</span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex justify-end gap-2">
                                  <Tooltip title="Ảnh theo màu">
                                    <button onClick={() => navigate(`/variants/${numericVariantId}/images?from=option-values&optionalValueId=${optionalValueId}`)} className="p-2 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors">
                                      <ImageIcon fontSize="small" />
                                    </button>
                                  </Tooltip>
                                  <Tooltip title="Giá riêng">
                                    <button onClick={() => navigate(`/variants/${numericVariantId}/price-manager?from=option-values&optionalValueId=${optionalValueId}`)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors">
                                      <PriceIcon fontSize="small" />
                                    </button>
                                  </Tooltip>
                                  <Tooltip title="Gỡ bỏ">
                                    <button onClick={() => handleDelete(x)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                                      <DeleteIcon fontSize="small" />
                                    </button>
                                  </Tooltip>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default VariantOptionValuesPage;
