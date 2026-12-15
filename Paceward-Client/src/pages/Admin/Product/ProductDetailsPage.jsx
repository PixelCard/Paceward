import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, IconButton } from "@mui/material";
import {
  AddShoppingCart as AddShoppingCartIcon,
  ArrowBack as ArrowBackIcon,
  Menu as MenuIcon,
  ShoppingBag as ShoppingBagIcon,
} from "@mui/icons-material";

import Sidebar from "../../../components/navigation/Sidebar";
import useProducts from "../../../hooks/useProducts";
import useCategories from "../../../hooks/useCategories";
import useProviders from "../../../hooks/useProvider";
import useProductVariants from "../../../hooks/useProductVariants";
import { getImagesByVariantId } from "../../../api/Product/variantImages";
import variantPricesApi from "../../../api/Product/variantPrices";
import optionalValuesApi from "../../../api/Product/optionalValues";
import variantOptionValuesApi from "../../../api/Product/variantOptionValues";
import { useAuth } from "../../../Context/AuthProvider";
import { PRICE_STATUS } from "../../../constrants/status";

const API_HOST = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const CART_STORAGE_KEY = "urbanstep_cart";

const toNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const money = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Math.max(0, toNumber(value, 0)));

const resolveImageUrl = (url) => {
  if (!url) return "";
  return String(url).startsWith("http") ? String(url) : `${API_HOST}/${String(url).replace(/^\/+/, "")}`;
};

const getActivePriceRow = (rows = []) => {
  const now = new Date();
  const active = (rows || []).filter((x) => {
    if (toNumber(x?.status, PRICE_STATUS.INACTIVE) !== PRICE_STATUS.ACTIVE) return false;
    const from = x?.validFrom ? new Date(x.validFrom) : new Date("1970-01-01");
    const to = x?.validTo ? new Date(x.validTo) : new Date("2099-12-31");
    return now >= from && now <= to;
  });
  if (active.length > 0) return active.sort((a, b) => toNumber(b?.id) - toNumber(a?.id))[0];
  return (rows || []).sort((a, b) => toNumber(b?.id) - toNumber(a?.id))[0] || null;
};

const getProductId = (p) => p?.productID ?? p?.id ?? p?.ProductID ?? null;
const getVariantId = (v) => v?.id ?? v?.variantId ?? v?.variantID ?? null;
const getCategoryId = (p) => p?.accessoriesID ?? p?.categoryID ?? p?.CategoryID ?? null;
const getProviderId = (p) => p?.providerID ?? p?.ProviderID ?? p?.providerId ?? null;
const getOptionalValueId = (x) => toNumber(x?.id ?? x?.Id ?? x?.optionalValueId ?? x?.OptionalValueId, 0);
const getVariantOptionValueId = (x) =>
  toNumber(
    x?.optionalValueId ?? x?.OptionalValueId ?? x?.optionValueId ?? x?.OptionValueId ?? x?.id ?? x?.Id,
    0
  );
const getVariantOptionVariantId = (x) =>
  toNumber(x?.variantId ?? x?.VariantId ?? x?.productVariantId ?? x?.ProductVariantId, 0);
const getImageOptionalValueId = (x) =>
  toNumber(x?.optionalValueId ?? x?.OptionalValueId ?? x?.optionValueId ?? x?.OptionValueId, 0);

export default function ProductDetailsPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const token = auth?.accessToken;

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("products");
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [variantImages, setVariantImages] = useState([]);
  const [activeImageId, setActiveImageId] = useState(null);
  const [allVariantOptionLinks, setAllVariantOptionLinks] = useState([]);
  const [optionalValueMap, setOptionalValueMap] = useState({});
  const [selectedByGroup, setSelectedByGroup] = useState({});
  const [activePriceRow, setActivePriceRow] = useState(null);
  const [loadingVariantData, setLoadingVariantData] = useState(false);
  const [qty, setQty] = useState(1);
  const [uiError, setUiError] = useState("");
  const [uiMessage, setUiMessage] = useState("");

  const numericProductId = useMemo(() => toNumber(productId, 0), [productId]);

  const { products, loading: productLoading, error: productError } = useProducts();
  const { categories, refresh: refreshCategories } = useCategories();
  const { providers, refresh: refreshProviders } = useProviders();
  const { variants, loading: variantLoading, error: variantError, fetchVariants } = useProductVariants();

  useEffect(() => {
    refreshCategories();
    refreshProviders();
  }, [refreshCategories, refreshProviders]);

  useEffect(() => {
    if (numericProductId > 0) fetchVariants(numericProductId);
  }, [numericProductId, fetchVariants]);

  useEffect(() => {
    if (!token) return;
    let mounted = true;
    optionalValuesApi
      .getAll(token)
      .then((res) => {
        if (!mounted) return;
        const rows = Array.isArray(res?.data) ? res.data : [];
        const map = {};
        rows.forEach((row) => {
          const id = getOptionalValueId(row);
          if (id > 0) map[id] = row;
        });
        setOptionalValueMap(map);
      })
      .catch(() => setOptionalValueMap({}));
    return () => {
      mounted = false;
    };
  }, [token]);

  const product = useMemo(
    () => (products || []).find((x) => toNumber(getProductId(x), 0) === numericProductId) || null,
    [products, numericProductId]
  );

  const selectedVariant = useMemo(() => {
    const list = variants || [];
    if (list.length === 0) return null;
    return list.find((x) => toNumber(getVariantId(x), 0) === toNumber(selectedVariantId, 0)) || list[0];
  }, [variants, selectedVariantId]);

  useEffect(() => {
    if (!selectedVariant) {
      setVariantImages([]);
      setActiveImageId(null);
      setActivePriceRow(null);
      setSelectedByGroup({});
      return;
    }

    let mounted = true;
    const variantId = toNumber(getVariantId(selectedVariant), 0);
    const loadVariantData = async () => {
      setLoadingVariantData(true);
      setUiError("");
      setUiMessage("");
      setQty(1);
      setActivePriceRow(null);
      setVariantImages([]);
      setActiveImageId(null);

      try {
        const [images, priceRes] = await Promise.all([
          getImagesByVariantId(variantId),
          variantPricesApi.getAllByVariantId(variantId),
        ]);

        if (!mounted) return;

        const sortedImages = [...(Array.isArray(images) ? images : [])].sort(
          (a, b) => toNumber(a?.sortOrder) - toNumber(b?.sortOrder)
        );
        setVariantImages(sortedImages);
        setActiveImageId(sortedImages[0]?.id ?? null);
        setActivePriceRow(getActivePriceRow(priceRes?.data || []));
      } catch {
        if (!mounted) return;
        setUiError("Không thể tải được dữ liệu các biến thể.");
        setVariantImages([]);
        setActiveImageId(null);
        setActivePriceRow(null);
      } finally {
        if (mounted) setLoadingVariantData(false);
      }
    };

    loadVariantData();

    return () => {
      mounted = false;
    };
  }, [selectedVariant]);

  useEffect(() => {
    if (!token) {
      setAllVariantOptionLinks([]);
      return;
    }

    let mounted = true;
    const loadAllVariantOptionLinks = async () => {
      const variantIds = [...new Set((variants || []).map((v) => toNumber(getVariantId(v), 0)).filter((id) => id > 0))];
      if (variantIds.length === 0) {
        setAllVariantOptionLinks([]);
        return;
      }

      try {
        const responses = await Promise.all(
          variantIds.map((variantId) =>
            variantOptionValuesApi.getByVariantId(variantId, token).catch(() => ({ data: [] }))
          )
        );
        if (!mounted) return;

        const dedup = new Map();
        responses.forEach((res) => {
          const rows = Array.isArray(res?.data) ? res.data : [];
          rows.forEach((row) => {
            const rowVariantId = getVariantOptionVariantId(row);
            const optionValueId = getVariantOptionValueId(row);
            if (rowVariantId <= 0 || optionValueId <= 0) return;
            dedup.set(`${rowVariantId}-${optionValueId}`, row);
          });
        });

        setAllVariantOptionLinks([...dedup.values()]);
      } catch {
        if (!mounted) return;
        setAllVariantOptionLinks([]);
      }
    };

    loadAllVariantOptionLinks();
    return () => {
      mounted = false;
    };
  }, [variants, token]);

  const categoryName = useMemo(() => {
    const cid = toNumber(getCategoryId(product), 0);
    const found = (categories || []).find((x) => toNumber(x?.id ?? x?.categoryID ?? x?.CategoryID, 0) === cid);
    return found?.name ?? found?.categoryName ?? "Chưa xác định";
  }, [categories, product]);

  const providerName = useMemo(() => {
    const pid = toNumber(getProviderId(product), 0);
    const found = (providers || []).find((x) => toNumber(x?.providerID ?? x?.id ?? x?.ProviderID, 0) === pid);
    return found?.providerName ?? found?.name ?? "Chưa xác định";
  }, [providers, product]);

  const activeVariantOptionValueIds = useMemo(() => {
    const selectedVariantNumericId = toNumber(getVariantId(selectedVariant), 0);
    if (selectedVariantNumericId <= 0) return new Set();

    const ids = new Set();
    allVariantOptionLinks.forEach((link) => {
      const linkVariantId = getVariantOptionVariantId(link);
      if (linkVariantId !== selectedVariantNumericId) return;

      const id = getVariantOptionValueId(link);
      if (id > 0) ids.add(id);
    });
    return ids;
  }, [selectedVariant, allVariantOptionLinks]);

  const optionGroups = useMemo(() => {
    const groups = {};
    allVariantOptionLinks.forEach((link) => {
      const id = getVariantOptionValueId(link);
      if (!id) return;
      const detail = optionalValueMap[id] || {};
      const typeId = toNumber(detail?.optionTypeId ?? detail?.OptionTypeId, 0) || -1;
      if (!groups[typeId]) groups[typeId] = { id: typeId, label: typeId === 1 ? "Kich co" : typeId === 2 ? "Mau sac" : "Tuy chon", items: [] };
      if (!groups[typeId].items.some((x) => x.id === id)) {
        groups[typeId].items.push({
          id,
          text: String(detail?.value ?? detail?.name ?? `Option #${id}`),
          price: toNumber(detail?.price ?? 0, 0),
        });
      }
    });
    return Object.values(groups);
  }, [allVariantOptionLinks, optionalValueMap]);

  useEffect(() => {
    setSelectedByGroup((prev) => {
      let changed = false;
      const next = {};
      Object.entries(prev).forEach(([groupId, valueId]) => {
        if (activeVariantOptionValueIds.has(toNumber(valueId, 0))) {
          next[groupId] = valueId;
        } else {
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [activeVariantOptionValueIds]);

  const selectedExtraPrice = useMemo(() => {
    let total = 0;
    Object.values(selectedByGroup).forEach((id) => {
      optionGroups.forEach((group) => {
        const found = group.items.find((item) => item.id === id);
        if (found) total += found.price;
      });
    });
    return total;
  }, [selectedByGroup, optionGroups]);

  const effectivePriceRow = selectedVariant ? activePriceRow : null;
  const basePrice = toNumber(effectivePriceRow?.price, 0);
  const discount = toNumber(effectivePriceRow?.discountPrice, 0);
  const finalPrice = Math.max(0, basePrice - discount + selectedExtraPrice);
  const variantStock = toNumber(selectedVariant?.quantity, 0);
  const canBuy = !!selectedVariant && variantStock > 0;
  const maxQty = Math.max(1, Math.min(20, variantStock || 1));

  const galleryItems = useMemo(() => {
    if (selectedVariant && variantImages.length > 0) return variantImages;
    const pImage = product?.imageUrl ?? product?.image ?? product?.thumbnailUrl ?? "";
    return pImage ? [{ id: "default", url: pImage }] : [];
  }, [selectedVariant, variantImages, product]);

  const activeImage = galleryItems.find((x) => String(x.id) === String(activeImageId)) || galleryItems[0] || null;

  const pickImageIdBySelectedOptions = useCallback(
    (selection) => {
      const selectedIds = new Set(
        Object.values(selection || {})
          .map((value) => toNumber(value, 0))
          .filter((value) => value > 0)
      );
      if (selectedIds.size === 0) return null;

      const match = variantImages.find((img) => selectedIds.has(getImageOptionalValueId(img)));
      return match?.id ?? null;
    },
    [variantImages]
  );

  useEffect(() => {
    if (variantImages.length === 0) return;

    const matchedId = pickImageIdBySelectedOptions(selectedByGroup);
    if (matchedId != null) {
      if (String(activeImageId) !== String(matchedId)) {
        setActiveImageId(matchedId);
      }
      return;
    }

    const activeStillExists = variantImages.some((img) => String(img?.id) === String(activeImageId));
    if (!activeStillExists) {
      setActiveImageId(variantImages[0]?.id ?? null);
    }
  }, [activeImageId, pickImageIdBySelectedOptions, selectedByGroup, variantImages]);

  const handleSelectOption = (groupId, valueId) => {
    if (!activeVariantOptionValueIds.has(valueId)) return;

    setSelectedByGroup((prev) => {
      const next = { ...prev };
      const isTogglingOff = prev[groupId] === valueId;
      next[groupId] = isTogglingOff ? null : valueId;

      // Uu tien anh cua option vua click.
      const directMatchId = isTogglingOff
        ? null
        : variantImages.find((img) => getImageOptionalValueId(img) === toNumber(valueId, 0))?.id ?? null;

      const matchedId = directMatchId ?? pickImageIdBySelectedOptions(next);
      if (matchedId != null) setActiveImageId(matchedId);
      return next;
    });
  };

  const updateQty = (value) => {
    setQty(Math.max(1, Math.min(maxQty, toNumber(value, 1))));
  };

  const pushToLocalCart = () => {
    if (!product || !selectedVariant || !canBuy) {
      setUiError("Vui lòng chọn biến thể còn hàng.");
      return false;
    }

    try {
      const payload = {
        productId: numericProductId,
        productName: product?.productName || "Sản phẩm",
        variantId: toNumber(getVariantId(selectedVariant), 0),
        variantName: selectedVariant?.variantName || "",
        quantity: qty,
        optionValueIds: Object.values(selectedByGroup).filter(Boolean),
        unitPrice: finalPrice,
        createdAt: new Date().toISOString(),
      };
      const current = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
      current.push(payload);
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(current));
      setUiError("");
      setUiMessage("Đã thêm vào giỏ hàng.");
      return true;
    } catch {
      setUiError("Không thể thêm vào giỏ hàng.");
      return false;
    }
  };

  const handleAddToCart = () => {
    pushToLocalCart();
  };

  const handleBuyNow = () => {
    const ok = pushToLocalCart();
    if (ok) navigate(`/products/${numericProductId}/details`);
  };

  if (!numericProductId) {
    return <div className="p-8 text-rose-600">Product ID khong hop le.</div>;
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-sky-50 via-white to-slate-50 text-slate-900">
      <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} basePath="/admin-dashboard" />
      <main className="flex-1 w-full">
        <Box sx={{ display: { xs: "block", lg: "none" }, p: 2, pb: 0 }}>
          <IconButton onClick={() => setIsMobileOpen(true)}>
            <MenuIcon />
          </IconButton>
        </Box>
        <div className="mx-auto max-w-[1700px] space-y-5 p-6 xl:w-[90%]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              <ArrowBackIcon fontSize="small" /> Quay lai
            </button>
            <button
              onClick={() => navigate(`/product-variants?productId=${numericProductId}`)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Quan ly ProductVariant
            </button>
          </div>

          {(productError || variantError || uiError) && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {productError || variantError || uiError}
            </div>
          )}

          {uiMessage && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              {uiMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <section className="space-y-4 xl:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="aspect-square rounded-xl bg-slate-50 p-4">
                  {activeImage ? (
                    <img
                      src={resolveImageUrl(activeImage?.url)}
                      alt={product?.productName || "Product"}
                      className="h-full w-full rounded-lg object-contain"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-slate-400">Khong co anh</div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Danh sach anh</p>
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {galleryItems.map((img, idx) => (
                    <button
                      key={String(img?.id ?? idx)}
                      onClick={() => setActiveImageId(img?.id ?? null)}
                      className={`h-20 overflow-hidden rounded-lg border-2 ${
                        String(activeImage?.id) === String(img?.id) ? "border-indigo-500" : "border-slate-200"
                      }`}
                    >
                      <img
                        src={resolveImageUrl(img?.url)}
                        alt={product?.productName || "Product"}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="space-y-4 xl:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h1 className="text-2xl font-black">
                  {productLoading ? "Dang tai..." : product?.productName || "Khong tim thay san pham"}
                </h1>
                <p className="mt-2 text-sm text-slate-600">{product?.shortDescription || "Chua co mo ta."}</p>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Danh muc</p>
                    <p className="font-semibold">{categoryName}</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Nha cung cap</p>
                    <p className="font-semibold">{providerName}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-black">Kich co giay</h2>
                  <span className="text-xs text-slate-500">{loadingVariantData ? "Dang tai..." : ""}</span>
                </div>
                {variantLoading ? (
                  <p className="text-sm text-slate-500">Dang tai variant...</p>
                ) : (variants || []).length === 0 ? (
                  <p className="text-sm text-slate-500">Khong co variant.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {variants.map((v) => {
                      const vid = getVariantId(v);
                      const active = toNumber(vid, 0) === toNumber(getVariantId(selectedVariant), 0);
                      return (
                        <button
                          key={String(vid)}
                          onClick={() => setSelectedVariantId(vid)}
                          className={`rounded-lg border-2 px-3 py-2 text-left ${
                            active ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-white"
                          }`}
                        >
                          <p className="font-semibold">{v?.variantName || `Variant #${vid}`}</p>
                          <p className="text-xs text-slate-500">Kho: {toNumber(v?.quantity, 0)}</p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="mb-3 text-lg font-black">Mau sac</h2>
                {optionGroups.length === 0 ? (
                  <p className="text-sm text-slate-500">Variant nay chua co option value.</p>
                ) : (
                  <div className="space-y-3">
                    {optionGroups.map((group) => (
                      <div key={group.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <p className="mb-2 text-xs font-bold uppercase text-slate-500">{group.label}</p>
                        <div className="flex flex-wrap gap-2">
                          {group.items.map((item) => {
                            const active = selectedByGroup[group.id] === item.id;
                            const disabled = !activeVariantOptionValueIds.has(item.id);
                            return (
                              <button
                                key={item.id}
                                disabled={disabled}
                                onClick={() => handleSelectOption(group.id, item.id)}
                                className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                                  active
                                    ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                                    : disabled
                                    ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-60"
                                    : "border-slate-300 bg-white text-slate-700"
                                }`}
                              >
                                {item.text}
                                {item.price > 0 ? ` (+${money(item.price)})` : ""}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <aside className="xl:col-span-3">
              <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">Gia ban</p>
                <p className="mt-1 text-3xl font-black">{money(finalPrice)}</p>
                <p
                  className={`mt-1 text-sm font-semibold ${
                    variantStock > 0 ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {variantStock > 0 ? `Con ${variantStock} san pham` : "Het hang"}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <div className="inline-flex overflow-hidden rounded-lg border border-slate-300">
                    <button onClick={() => updateQty(qty - 1)} className="h-9 w-9 font-bold hover:bg-slate-100">
                      -
                    </button>
                    <input
                      value={qty}
                      onChange={(e) => updateQty(e.target.value)}
                      className="h-9 w-12 border-x border-slate-300 text-center font-bold outline-none"
                    />
                    <button onClick={() => updateQty(qty + 1)} className="h-9 w-9 font-bold hover:bg-slate-100">
                      +
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={!canBuy}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                >
                  <AddShoppingCartIcon sx={{ fontSize: 18 }} /> Them vao gio
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={!canBuy}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <ShoppingBagIcon sx={{ fontSize: 18 }} /> Mua ngay
                </button>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}

