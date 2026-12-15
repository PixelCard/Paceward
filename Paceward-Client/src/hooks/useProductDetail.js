/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import useProducts from "./useProducts";
import useCategories from "./useCategories";
import useProvider from "./useProvider";
import { useAuth } from "../Context/AuthProvider";

import productVariantsApi from "../api/Product/productVariants";
import { getImagesByVariantId, getSharedImagesByOptionValue } from "../api/Product/variantImages";
import variantPricesApi from "../api/Product/variantPrices";
import { cartApi } from "../api/Order/cart";
import useRefreshToken from "./useRefreshToken";
import { PRICE_STATUS, VARIANT_STATUS } from "../constrants/status";
import {
  buildGuestCartItemKey,
  getGuestCartItems,
  saveGuestCartItems,
} from "../utils/guestCart";
import {
  getSelectedOptionalValueId,
  pickActivePriceRowForSelection,
} from "./useProductDetail.pricing";

const API_HOST = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const API_BASE = `${API_HOST}/api`;
const MIN_QTY = 1;
const MAX_QTY = 3;

// --- CÁC HÀM HELPER ---
export const money = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Math.max(0, Number(value) || 0));

export const getNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const getVariantStatus = (row) => getNumber(row?.status, VARIANT_STATUS.INACTIVE);
const getPriceParts = (priceRow) => {
  if (!priceRow) return { base: 0, discount: 0, final: 0, hasDiscount: false };
  const base = getNumber(priceRow?.price);
  const discount = getNumber(priceRow?.discountPrice);
  const final = Math.max(0, base - discount);
  return { base, discount, final, hasDiscount: discount > 0 && base > final };
};

const getOptionTypeId = (x) => getNumber(x?.optionTypeId ?? x?.OptionTypeId, 0);
const getOptionalValueId = (x) => getNumber(x?.id ?? x?.Id ?? x?.optionalValueId ?? x?.OptionalValueId, 0);
const getVariantOptionValueId = (x) => getNumber(x?.optionalValueId ?? x?.OptionalValueId ?? x?.optionValueId ?? x?.OptionValueId ?? x?.id ?? x?.Id, 0);
const getVariantOptionVariantId = (x) => getNumber(x?.variantId ?? x?.VariantId ?? x?.productVariantId ?? x?.ProductVariantId, 0);
const getOptionValueText = (x) => x?.value ?? x?.Value ?? x?.name ?? x?.Name ?? "";
const getOptionValuePrice = (x) => getNumber(x?.price ?? x?.Price, 0);
export const getVariantId = (v) => getNumber(v?.id ?? v?.variantId ?? v?.variantID, 0);
export const getVariantQuantity = (v) => getNumber(v?.quantity, 0);
const getImageOptionalValueId = (x) => getNumber(x?.optionalValueId ?? x?.OptionalValueId ?? x?.optionValueId ?? x?.OptionValueId, 0);
const getImageSortOrder = (x) => getNumber(x?.sortOrder ?? x?.SortOrder, 0);
const getImageId = (x) => getNumber(x?.id ?? x?.Id, 0);
const getImageRawUrl = (x) => String(x?.url ?? x?.Url ?? "").trim();
const getImageKey = (x) => {
  const id = getImageId(x);
  if (id > 0) return `id:${id}`;
  const rawUrl = getImageRawUrl(x);
  if (rawUrl) return `url:${rawUrl}`;
  return "";
};

const sortImagesBySortOrderThenId = (rows = []) =>
  [...(Array.isArray(rows) ? rows : [])].sort((a, b) => {
    const sortDiff = getImageSortOrder(a) - getImageSortOrder(b);
    if (sortDiff !== 0) return sortDiff;
    return getImageId(a) - getImageId(b);
  });

const dedupeImagesByUrl = (rows = []) => {
  const deduped = [];
  const seen = new Set();
  for (const row of sortImagesBySortOrderThenId(rows)) {
    const key = getImageRawUrl(row).trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(row);
  }
  return deduped;
};

const getOptionTypeName = (optionTypeId) => {
  if (optionTypeId === 1) return "Màu sắc";
  if (optionTypeId === 2) return "Kích cỡ";
  return `Tùy chọn #${optionTypeId || "Khác"}`;
};

// --- MAIN HOOK ---
export default function useProductDetailLogic() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const productId = getNumber(searchParams.get("id"), 0);
  const { auth } = useAuth();
  const refresh = useRefreshToken();
  const token = auth?.accessToken;
  const accountId = getNumber(auth?.accountId, 0);
  const isAuthenticated = !!auth?.accessToken || !!auth?.accountId || !!auth?.user;

  const { products, loading: productsLoading } = useProducts();
  const { categories } = useCategories();
  const { providers } = useProvider();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [activeVariant, setActiveVariant] = useState(null);

  const [images, setImages] = useState([]);
  const [activeImage, setActiveImage] = useState(null);

  const [variantPriceRows, setVariantPriceRows] = useState([]);
  const [allVariantOptionLinks, setAllVariantOptionLinks] = useState([]);
  const [optionalValueMap, setOptionalValueMap] = useState({});
  const [rankCalculatedPrice, setRankCalculatedPrice] = useState(null);
  const [rankMeta, setRankMeta] = useState({ appliedRank: "Standard", discountRate: 0 });

  const [selectedByGroup, setSelectedByGroup] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [screenError, setScreenError] = useState("");
  const [notice, setNotice] = useState("");

  const resolveImageUrl = (url) => {
    if (!url) return "";
    return url.startsWith("http") ? url : `${API_HOST}/${String(url).replace(/^\/+/, "")}`;
  };

  const loadOptionalValues = async () => {
    try {
      const res = await axios.get(`${API_BASE}/optional-values`);
      const map = {};
      for (const row of res?.data || []) {
        const id = getOptionalValueId(row);
        if (id > 0) map[id] = row;
      }
      setOptionalValueMap(map);
    } catch (error) {
      console.error(error);
      setOptionalValueMap({});
    }
  };

  useEffect(() => { loadOptionalValues(); }, []);

  useEffect(() => {
    if (!Array.isArray(products) || products.length === 0 || productId <= 0) { setProduct(null); return; }
    const found = products.find((p) => getNumber(p?.productID ?? p?.id) === productId);
    setProduct(found || null);
  }, [products, productId]);

  useEffect(() => {
    if (productId <= 0) return;
    let mounted = true;
    const loadVariants = async () => {
      try {
        setScreenError("");
        const res = await productVariantsApi.getAll(productId);
        const all = Array.isArray(res?.data) ? res.data : [];
        const preferredActiveRows = all.filter(
          (v) => getVariantStatus(v) === VARIANT_STATUS.ACTIVE
        );
        const activeRows =
          preferredActiveRows.length > 0
            ? preferredActiveRows
            : all.filter((v) => getVariantStatus(v) === VARIANT_STATUS.INACTIVE);
        if (!mounted) return;
        setVariants(activeRows);
        setActiveVariant(activeRows[0] || null);
      } catch (error) {
        console.error(error);
        if (!mounted) return;
        setVariants([]); setActiveVariant(null); setScreenError("Không thể tải danh sách biến thể.");
      }
    };
    loadVariants();
    return () => { mounted = false; };
  }, [productId]);

  useEffect(() => {
    if (!activeVariant) {
      setImages([]); setActiveImage(null); setVariantPriceRows([]);
      setRankCalculatedPrice(null); setRankMeta({ appliedRank: "Standard", discountRate: 0 });
      return;
    }
    let mounted = true;
    const loadVariantData = async () => {
      setScreenError(""); setNotice("");
      try {
        const variantId = getVariantId(activeVariant);
        const [ownImageRows, priceRes] = await Promise.all([
          getImagesByVariantId(variantId).catch(() => []),
          variantPricesApi.getAllByVariantId(variantId),
        ]);
        if (!mounted) return;
        const ownImages = Array.isArray(ownImageRows) ? ownImageRows : [];

        const activeVariantOptionValueIdSet = new Set();
        for (const row of allVariantOptionLinks) {
          if (getVariantOptionVariantId(row) !== variantId) continue;
          const optionalValueId = getVariantOptionValueId(row);
          if (optionalValueId > 0) activeVariantOptionValueIdSet.add(optionalValueId);
        }

        const activeOptionValueIds = [...activeVariantOptionValueIdSet];
        let sharedRows = [];
        if (activeOptionValueIds.length > 0) {
          const responses = await Promise.all(
            activeOptionValueIds.map((optionalValueId) =>
              getSharedImagesByOptionValue({ variantId, optionalValueId }).catch(() => [])
            )
          );
          sharedRows = responses.flatMap((rows) => (Array.isArray(rows) ? rows : []));
        }

        const sourceRows = sharedRows.length > 0 ? sharedRows : ownImages;
        const sortedImages = dedupeImagesByUrl(sourceRows);
        setImages(sortedImages); setActiveImage(sortedImages[0] || null);
        setVariantPriceRows(Array.isArray(priceRes?.data) ? priceRes.data : []);
      } catch (error) {
        console.error(error);
        if (!mounted) return;
        setScreenError("Không thể tải dữ liệu ảnh/giá/tùy chọn của biến thể.");
      }
    };
    loadVariantData();
    return () => { mounted = false; };
  }, [activeVariant, allVariantOptionLinks]);

  const selectedOptionalValueId = useMemo(
    () => getSelectedOptionalValueId(selectedByGroup),
    [selectedByGroup]
  );

  const activePriceRow = useMemo(
    () => pickActivePriceRowForSelection(variantPriceRows, selectedOptionalValueId),
    [selectedOptionalValueId, variantPriceRows]
  );

  useEffect(() => {
    const variantPriceId = getNumber(activePriceRow?.id ?? activePriceRow?.Id, 0);
    if (variantPriceId <= 0) {
      setRankCalculatedPrice(null); setRankMeta({ appliedRank: "Standard", discountRate: 0 }); return;
    }
    let mounted = true;
    const loadRankPrice = async () => {
      try {
        const params = {};
        if (accountId > 0) {
          params.accountId = accountId;
        } else if (!token) {
          // Guest flow: always hit calculate endpoint with Standard rank.
          params.rank = 0;
        }
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const res = await variantPricesApi.getCalculatedPrice(variantPriceId, params, config);
        const data = res?.data || {};
        if (!mounted) return;
        const calculated = getNumber(data?.price, Number.NaN);
        setRankCalculatedPrice(Number.isFinite(calculated) ? calculated : null);
        setRankMeta({ appliedRank: data?.appliedRank || "Standard", discountRate: getNumber(data?.discountRate, 0) });
      } catch (error) {
        console.error(error);
        if (!mounted) return;
        setRankCalculatedPrice(null); setRankMeta({ appliedRank: "Standard", discountRate: 0 });
      }
    };
    loadRankPrice();
    return () => { mounted = false; };
  }, [activePriceRow, accountId, token]);

  useEffect(() => {
    let mounted = true;
    const loadAllVariantOptionLinks = async () => {
      const variantIds = [...new Set((variants || []).map((v) => getVariantId(v)).filter((id) => id > 0))];
      if (variantIds.length === 0) { setAllVariantOptionLinks([]); return; }
      try {
        const responses = await Promise.all(variantIds.map((variantId) => axios.get(`${API_BASE}/variant-option-values/by-variant/${variantId}`).catch(() => ({ data: [] }))));
        if (!mounted) return;
        const dedup = new Map();
        for (const response of responses) {
          const rows = Array.isArray(response?.data) ? response.data : [];
          for (const row of rows) {
            const rowVariantId = getVariantOptionVariantId(row);
            const optionValueId = getVariantOptionValueId(row);
            if (rowVariantId <= 0 || optionValueId <= 0) continue;
            dedup.set(`${rowVariantId}-${optionValueId}`, row);
          }
        }
        setAllVariantOptionLinks([...dedup.values()]);
      } catch (error) {
        console.error(error);
        if (!mounted) return;
        setAllVariantOptionLinks([]);
      }
    };
    loadAllVariantOptionLinks();
    return () => { mounted = false; };
  }, [variants]);

  const activeVariantOptionValueIds = useMemo(() => {
    const activeVariantId = getVariantId(activeVariant);
    if (activeVariantId <= 0) return new Set();
    const ids = new Set();
    for (const row of allVariantOptionLinks) {
      const rowVariantId = getVariantOptionVariantId(row);
      if (rowVariantId !== activeVariantId) continue;
      const optionValueId = getVariantOptionValueId(row);
      if (optionValueId > 0) ids.add(optionValueId);
    }
    return ids;
  }, [activeVariant, allVariantOptionLinks]);

  const optionGroups = useMemo(() => {
    if (!activeVariant) return [];

    const groups = {};
    const seenOptionValueIds = new Set();

    for (const row of allVariantOptionLinks) {
      const optionValueId = getVariantOptionValueId(row);
      if (optionValueId <= 0) continue;
      if (seenOptionValueIds.has(optionValueId)) continue;
      if (!optionalValueMap[optionValueId]) continue;

      seenOptionValueIds.add(optionValueId);
      const optionDetail = optionalValueMap[optionValueId];
      const optionTypeId = getOptionTypeId(optionDetail);
      if (!groups[optionTypeId]) {
        groups[optionTypeId] = { optionTypeId, label: getOptionTypeName(optionTypeId), items: [] };
      }

      groups[optionTypeId].items.push({
        id: optionValueId,
        text: getOptionValueText(optionDetail) || `Option #${optionValueId}`,
        price: getOptionValuePrice(optionDetail),
      });
    }

    const sorted = Object.values(groups).map((group) => ({
      ...group,
      items: [...group.items].sort((a, b) => a.text.localeCompare(b.text)),
    }));

    return sorted.sort((a, b) => a.optionTypeId - b.optionTypeId);
  }, [activeVariant, allVariantOptionLinks, optionalValueMap]);

  useEffect(() => {
    setSelectedByGroup((prev) => {
      let changed = false; const next = {};
      for (const [groupId, optionValueId] of Object.entries(prev)) {
        if (activeVariantOptionValueIds.has(getNumber(optionValueId, 0))) { next[groupId] = optionValueId; } else { changed = true; }
      }
      return changed ? next : prev;
    });
  }, [activeVariantOptionValueIds]);

  const selectedOptionTotal = useMemo(() => {
    let total = 0;
    for (const optionValueId of Object.values(selectedByGroup)) {
      const row = optionalValueMap[optionValueId]; total += getOptionValuePrice(row);
    }
    return total;
  }, [optionalValueMap, selectedByGroup]);

  const priceParts = useMemo(() => getPriceParts(activePriceRow), [activePriceRow]);
  const baseAfterHardDiscount = priceParts.final;
  const hasRankDiscount = rankCalculatedPrice != null && rankCalculatedPrice < baseAfterHardDiscount;
  const effectiveBasePrice = hasRankDiscount ? rankCalculatedPrice : baseAfterHardDiscount;
  const finalPrice = Math.max(0, effectiveBasePrice + selectedOptionTotal);
  const oldPrice = hasRankDiscount ? Math.max(0, baseAfterHardDiscount + selectedOptionTotal) : priceParts.hasDiscount ? Math.max(0, priceParts.base + selectedOptionTotal) : null;
  const savingsAmount = oldPrice != null ? Math.max(0, oldPrice - finalPrice) : 0;

  const variantStock = getVariantQuantity(activeVariant);
  const canBuy = !!activeVariant && variantStock > 0;

  const pickImageBySelectedOptions = useCallback((selection) => {
    const selectedIds = new Set(Object.values(selection || {}).map((id) => getNumber(id, 0)).filter((id) => id > 0));
    if (selectedIds.size === 0) return null;
    return images.find((img) => selectedIds.has(getImageOptionalValueId(img))) || null;
  }, [images]);

  useEffect(() => {
    if (images.length === 0) { if (activeImage != null) setActiveImage(null); return; }
    const selectedIds = new Set(
      Object.values(selectedByGroup || [])
        .map((id) => getNumber(id, 0))
        .filter((id) => id > 0)
    );
    const activeOptionValueId = getImageOptionalValueId(activeImage);
    const activeMatchesSelection =
      selectedIds.size > 0 &&
      activeOptionValueId > 0 &&
      selectedIds.has(activeOptionValueId);

    const matchedByOption = pickImageBySelectedOptions(selectedByGroup);
    if (matchedByOption) {
      // Respect manual thumbnail selection as long as it still belongs to selected options.
      if (!activeMatchesSelection && getImageKey(activeImage) !== getImageKey(matchedByOption)) {
        setActiveImage(matchedByOption);
      }
      return;
    }
    const activeKey = getImageKey(activeImage);
    const activeStillExists = activeKey ? images.some((img) => getImageKey(img) === activeKey) : false;
    if (!activeStillExists) { setActiveImage(images[0]); }
  }, [activeImage, images, pickImageBySelectedOptions, selectedByGroup]);

  const handleSelectOption = (groupId, optionValueId) => {
    if (!activeVariantOptionValueIds.has(optionValueId)) return;
    setSelectedByGroup((prev) => {
      const current = prev[groupId]; const next = { ...prev };
      if (current === optionValueId) { delete next[groupId]; } else { next[groupId] = optionValueId; }
      const directMatch = current === optionValueId ? null : images.find((img) => getImageOptionalValueId(img) === getNumber(optionValueId, 0)) || null;
      const matchedByOption = directMatch || pickImageBySelectedOptions(next);
      if (matchedByOption) { setActiveImage(matchedByOption); }
      return next;
    });
  };

  const updateQty = (value) => { 
    const maxAllowed = Math.min(MAX_QTY, variantStock);
    setQuantity(Math.min(maxAllowed, Math.max(MIN_QTY, getNumber(value, 1)))); 
  };

  const addToCart = async () => {
    if (!canBuy || !activeVariant || !product) return false;

    try {
      let accessToken = token || '';
      if (isAuthenticated && !accessToken) {
        const refreshed = await refresh();
        accessToken = refreshed?.accessToken || '';
      }

      if (!accessToken) {
        const guestItems = getGuestCartItems();
        const itemKey = buildGuestCartItemKey(getVariantId(activeVariant), selectedOptionalValueId);
        const existingIndex = guestItems.findIndex((item) => String(item.id) === itemKey);
        const nextQuantity = existingIndex >= 0
          ? Number(guestItems[existingIndex]?.quantity || 0) + quantity
          : quantity;

        if (variantStock > 0 && nextQuantity > variantStock) {
          setNotice(`Số lượng yêu cầu vượt tồn kho. Hiện còn ${variantStock} sản phẩm.`);
          return false;
        }

        const guestItem = {
          id: itemKey,
          productVariantId: getVariantId(activeVariant),
          optionalValueId: selectedOptionalValueId,
          name: productName,
          optionSummary: activeVariantName,
          imageUrl: activeImage ? resolveImageUrl(getImageRawUrl(activeImage)) : '',
          unitPrice: finalPrice,
          quantity,
          availableStock: variantStock,
          isSelected: true,
        };

        const nextItems = [...guestItems];
        if (existingIndex >= 0) {
          nextItems[existingIndex] = {
            ...nextItems[existingIndex],
            ...guestItem,
            quantity: nextQuantity,
          };
        } else {
          nextItems.push(guestItem);
        }

        saveGuestCartItems(nextItems);
        setNotice('Đã thêm sản phẩm vào giỏ hàng.');
        return true;
      }

      await cartApi.addToCart(
        getVariantId(activeVariant),
        quantity,
        accessToken,
        selectedOptionalValueId
      );
      setNotice('Da them san pham vao gio hang.');
      return true;
    } catch (error) {
      console.error(error);

      if (error?.response?.status === 401) {
        try {
          const refreshed = await refresh();
          const refreshedToken = refreshed?.accessToken || '';
          if (!refreshedToken) {
            setNotice('Phiên đăng nhập hết hạn. Bạn có thể tiếp tục mua như khách vãng lai.');
            return false;
          }

          await cartApi.addToCart(
            getVariantId(activeVariant),
            quantity,
            refreshedToken,
            selectedOptionalValueId
          );
          setNotice('Da them san pham vao gio hang.');
          return true;
        } catch (retryError) {
          console.error(retryError);
          setNotice('Phien dang nhap het han. Vui long dang nhap lai.');
          redirectLogin();
          return false;
        }
      }

      setNotice('Khong the them vao gio hang luc nay.');
      return false;
    }
  };
  const handleAddToCart = async () => { await addToCart(); };

  
  const handleBuyNow = async () => {
    const added = await addToCart();
    if (added) navigate("/cart");
  };

  const productName = product?.productName || "Sản phẩm";
  const shortDescription = product?.shortDescription || "Sản phẩm chưa có mô tả ngắn.";
  
  const categoryName = useMemo(() => {
    const inlineName = product?.categoryName ?? product?.CategoryName ?? product?.accessoryName ?? product?.accessoriesName ?? product?.accessory?.name;
    if (inlineName) return inlineName;
    const categoryId = getNumber(product?.accessoriesID ?? product?.categoryID ?? product?.accessoryID, 0);
    if (categoryId <= 0) return "Chưa cập nhật";
    const found = (categories || []).find((c) => getNumber(c?.id ?? c?.categoryID ?? c?.CategoryID, 0) === categoryId);
    return found?.name ?? found?.categoryName ?? found?.CategoryName ?? "Chưa cập nhật";
  }, [categories, product]);

  const providerName = useMemo(() => {
    const inlineName = product?.providerName ?? product?.ProviderName ?? product?.provider?.name ?? product?.provider?.providerName;
    if (inlineName) return inlineName;
    const providerId = getNumber(product?.providerID ?? product?.ProviderID ?? product?.providerId, 0);
    if (providerId <= 0) return "Chưa cập nhật";
    const found = (providers || []).find((p) => getNumber(p?.id ?? p?.providerID ?? p?.ProviderID, 0) === providerId);
    return found?.name ?? found?.providerName ?? found?.ProviderName ?? "Chưa cập nhật";
  }, [product, providers]);

  const activeVariantName = activeVariant?.variantName || "Chưa chọn phân loại";

  // Trả về toàn bộ data và function cần thiết cho UI
  return {
    navigate,
    productsLoading,
    product,
    productName,
    shortDescription,
    categoryName,
    providerName,
    variants,
    activeVariant,
    activeVariantName,
    variantStock,
    optionGroups,
    selectedByGroup,
    activeVariantOptionValueIds,
    finalPrice,
    oldPrice,
    savingsAmount,
    hasRankDiscount,
    rankMeta,
    images,
    activeImage,
    quantity,
    screenError,
    notice,
    setNotice,         
    setScreenError,    
    canBuy,
    setActiveVariant,
    setActiveImage,
    handleSelectOption,
    updateQty,
    handleAddToCart,
    handleBuyNow,
    resolveImageUrl,
  };
}
