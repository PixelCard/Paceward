import { useEffect, useState } from "react";
import axios from "axios";
import productVariantsApi from "../api/Product/productVariants";
import { getImagesByVariantId } from "../api/Product/variantImages";
import variantPricesApi from "../api/Product/variantPrices";
import { PRICE_STATUS, PRODUCT_STATUS, VARIANT_STATUS } from "../constrants/status";

const API_HOST = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const API_BASE = `${API_HOST}/api`;
const CATALOG_DEBUG = import.meta.env.DEV;
const BACKEND_GENERIC_DB_ERROR_TEXT = "the operation violates data constraints or related records still exist.";

const getNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const getVariantId = (row) => getNumber(row?.id ?? row?.variantId ?? row?.variantID, 0);
const getVariantStatus = (row) => getNumber(row?.status, VARIANT_STATUS.INACTIVE);
const getProductStatus = (row) => getNumber(row?.status, PRODUCT_STATUS.INACTIVE);
const getPriceStatus = (row) => getNumber(row?.status, PRICE_STATUS.INACTIVE);
const getProductCategoryId = (row) =>
  getNumber(
    row?.accessoriesID ??
      row?.AccessoriesID ??
      row?.accessoriesId ??
      row?.AccessoriesId ??
      row?.categoryID ??
      row?.CategoryID ??
      row?.categoryId ??
      row?.CategoryId ??
      row?.accessoryID ??
      row?.accessoryId,
    0
  );
const getProductProviderId = (row) =>
  getNumber(row?.providerID ?? row?.ProviderID ?? row?.providerId ?? row?.idProvider, 0);
const getProductCreatedAt = (row) =>
  row?.createdAt ?? row?.CreatedAt ?? row?.createAt ?? row?.CreateAt ?? null;
const getProductHomeVisibility = (row) => Boolean(row?.isVisibleOnHome ?? row?.IsVisibleOnHome ?? true);
const getProductIsHot = (row) => Boolean(row?.isHot ?? row?.IsHot ?? false);
const getProductSoldQuantity = (row) => getNumber(row?.soldQuantity ?? row?.SoldQuantity, 0);
const getVariantQuantity = (row) => Math.max(0, getNumber(row?.quantity ?? row?.Quantity, 0));
const getVariantOptionValueId = (row) =>
  getNumber(row?.optionalValueId ?? row?.OptionalValueId ?? row?.optionValueId ?? row?.id, 0);
const getImageOptionalValueId = (row) =>
  getNumber(row?.optionalValueId ?? row?.OptionalValueId ?? row?.optionValueId ?? row?.OptionValueId, 0);
const getOptionValueText = (row) => (row?.value ?? row?.Value ?? row?.name ?? row?.Name ?? "").trim();

const unwrapRows = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.value)) return payload.value;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
};

const normalizeText = (value) => String(value || "").replace(/\s+/g, " ").trim();
const normalizeTagText = (value) => normalizeText(value).toUpperCase();
const isGenericServerErrorText = (value) =>
  normalizeText(value).toLocaleLowerCase("en-US") === BACKEND_GENERIC_DB_ERROR_TEXT;
const cleanOptionLabel = (value) =>
  normalizeText(value).replace(/^(size|mau|màu|color|option)\s*[:-]?\s*/i, "");
const buildDisplayName = (productName, optionValue) => {
  const cleanProductName = normalizeText(productName);
  const cleanOption = normalizeText(optionValue);
  if (!cleanProductName && !cleanOption) return "San pham";
  if (!cleanOption) return cleanProductName;

  const productLower = cleanProductName.toLocaleLowerCase("vi-VN");
  const optionLower = cleanOption.toLocaleLowerCase("vi-VN");
  if (productLower.includes(optionLower)) return cleanProductName;

  return `${cleanProductName} - ${cleanOption}`;
};

const getActivePrice = (prices = []) => {
  const now = new Date();
  const rows = unwrapRows(prices);

  const strictActivePrice = rows.find((row) => {
    if (getPriceStatus(row) !== PRICE_STATUS.ACTIVE) return false;
    const from = row?.validFrom ? new Date(row.validFrom) : new Date("1970-01-01");
    const to = row?.validTo ? new Date(row.validTo) : new Date("2099-12-31");
    return now >= from && now <= to;
  });
  if (strictActivePrice) return strictActivePrice;

  // Compatibility fallback for legacy data where active/inactive might be flipped.
  return rows.find((row) => {
    if (getPriceStatus(row) !== PRICE_STATUS.INACTIVE) return false;
    const from = row?.validFrom ? new Date(row.validFrom) : new Date("1970-01-01");
    const to = row?.validTo ? new Date(row.validTo) : new Date("2099-12-31");
    return now >= from && now <= to;
  });
};

const getLatestPrice = (prices = []) =>
  [...unwrapRows(prices)].sort(
    (a, b) =>
      new Date(b?.validFrom || "1970-01-01").getTime() - new Date(a?.validFrom || "1970-01-01").getTime() ||
      getNumber(b?.id) - getNumber(a?.id)
  )[0] || null;

const resolveImageUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${API_HOST}/${String(url).replace(/^\/+/, "")}`;
};

const getErrorMeta = (error) => ({
  message: error?.message,
  status: error?.response?.status,
  url: error?.config?.url,
  data: error?.response?.data,
});

export default function useCatalogDisplayProducts(products) {
  const [displayProducts, setDisplayProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadDisplayProducts = async () => {
      if (!Array.isArray(products) || products.length === 0) {
        if (mounted) {
          setDisplayProducts([]);
          setLoading(false);
        }
        return;
      }

      if (mounted) setLoading(true);

      try {
        const activeProducts = products.filter((row) => getProductStatus(row) === PRODUCT_STATUS.ACTIVE);
        if (activeProducts.length === 0) {
          if (CATALOG_DEBUG) {
            console.log("[CATALOG_DISPLAY] no active products", {
              productsCount: products.length,
            });
          }
          if (mounted) {
            setDisplayProducts([]);
            setLoading(false);
          }
          return;
        }

        const optionalValueMap = new Map();
        let skipInvalidProductId = 0;
        let skipNoVariant = 0;
        let skipNoPrice = 0;
        let fallbackPriceCount = 0;
        let legacyVariantFallbackCount = 0;
        let productErrorCount = 0;

        if (CATALOG_DEBUG) {
          console.log("[CATALOG_DISPLAY] start", {
            productsCount: products.length,
            activeProductsCount: activeProducts.length,
            productSample: activeProducts[0] || null,
          });
        }

        try {
          const optionalValuesRes = await axios.get(`${API_BASE}/optional-values`);
          unwrapRows(optionalValuesRes?.data).forEach((row) => {
            const id = getNumber(row?.id ?? row?.Id ?? row?.optionalValueId ?? row?.OptionalValueId, 0);
            if (id > 0) optionalValueMap.set(id, row);
          });
          if (CATALOG_DEBUG) {
            console.log("[CATALOG_DISPLAY] optional-values loaded", {
              count: optionalValueMap.size,
            });
          }
        } catch (error) {
          if (CATALOG_DEBUG) {
            console.warn("[CATALOG_DISPLAY] optional-values failed, continue without option labels", getErrorMeta(error));
          }
        }

        const productRows = await Promise.all(
          activeProducts.map(async (product) => {
            try {
              const productId = getNumber(product?.productID ?? product?.id, 0);
              if (productId <= 0) {
                skipInvalidProductId += 1;
                if (CATALOG_DEBUG) {
                  console.warn("[CATALOG_DISPLAY] skip invalid product id", { product });
                }
                return [];
              }

              const variantRes = await productVariantsApi.getAll(productId);
              const variantRows = unwrapRows(variantRes?.data);
              let activeVariants = variantRows
                .filter((row) => getVariantStatus(row) === VARIANT_STATUS.ACTIVE)
                .sort((a, b) => getVariantQuantity(b) - getVariantQuantity(a) || getVariantId(b) - getVariantId(a));
              if (activeVariants.length === 0) {
                // Compatibility fallback for legacy data where status is inverted.
                activeVariants = variantRows
                  .filter((row) => getVariantStatus(row) === VARIANT_STATUS.INACTIVE)
                  .sort((a, b) => getVariantQuantity(b) - getVariantQuantity(a) || getVariantId(b) - getVariantId(a));
                if (activeVariants.length > 0) legacyVariantFallbackCount += 1;
              }
              if (activeVariants.length === 0) {
                skipNoVariant += 1;
                if (CATALOG_DEBUG) {
                  console.warn("[CATALOG_DISPLAY] skip no active variant", {
                    productId,
                    productName: product?.productName,
                    variantsCount: variantRows.length,
                  });
                }
                return [];
              }

              let selectedVariantId = 0;
              let selectedPrice = null;
              let selectedActivePrice = null;
              let selectedVariantStock = -1;

              for (const variant of activeVariants) {
                const candidateVariantId = getVariantId(variant);
                if (candidateVariantId <= 0) continue;

                const candidatePriceRes = await variantPricesApi.getAllByVariantId(candidateVariantId);
                const candidatePrices = unwrapRows(candidatePriceRes?.data || []);
                const candidateActivePrice = getActivePrice(candidatePrices);
                const candidatePrice = candidateActivePrice || getLatestPrice(candidatePrices);
                if (!candidatePrice) continue;

                const candidateStock = getVariantQuantity(variant);
                const currentScore = (selectedActivePrice ? 2 : 0) + (selectedVariantStock > 0 ? 4 : 0);
                const candidateScore = (candidateActivePrice ? 2 : 0) + (candidateStock > 0 ? 4 : 0);

                if (!selectedPrice || candidateScore > currentScore) {
                  selectedVariantId = candidateVariantId;
                  selectedPrice = candidatePrice;
                  selectedActivePrice = candidateActivePrice;
                  selectedVariantStock = candidateStock;
                }
              }

              if (selectedVariantId <= 0 && activeVariants.length > 0) {
                selectedVariantId = getVariantId(activeVariants[0]);
              }

              if (!selectedPrice && selectedVariantId > 0) {
                selectedPrice = {
                  price: 0,
                  discountPrice: 0,
                };
              }

              if (!selectedPrice || selectedVariantId <= 0) {
                skipNoPrice += 1;
                if (CATALOG_DEBUG) {
                  console.warn("[CATALOG_DISPLAY] skip no price on all active variants", {
                    productId,
                    productName: product?.productName,
                    activeVariantCount: activeVariants.length,
                  });
                }
                return [];
              }

              const [images, optionLinkRes] = await Promise.all([
                getImagesByVariantId(selectedVariantId),
                axios
                  .get(`${API_BASE}/variant-option-values/by-variant/${selectedVariantId}`)
                  .catch(() => ({ data: [] })),
              ]);

              let sortedImages = [...unwrapRows(images)].sort(
                (a, b) => getNumber(a?.sortOrder) - getNumber(b?.sortOrder)
              );
              if (sortedImages.length === 0) {
                for (const variant of activeVariants) {
                  const fallbackVariantId = getVariantId(variant);
                  if (fallbackVariantId <= 0 || fallbackVariantId === selectedVariantId) continue;

                  const fallbackImages = await getImagesByVariantId(fallbackVariantId).catch(
                    () => []
                  );
                  const fallbackSortedImages = [...unwrapRows(fallbackImages)].sort(
                    (a, b) => getNumber(a?.sortOrder) - getNumber(b?.sortOrder)
                  );
                  if (fallbackSortedImages.length > 0) {
                    sortedImages = fallbackSortedImages;
                    break;
                  }
                }
              }
              const primaryImage = sortedImages[0];
              const imageByOptionalValueId = new Map();
              sortedImages.forEach((imageRow) => {
                const optionalValueId = getImageOptionalValueId(imageRow);
                if (optionalValueId > 0 && !imageByOptionalValueId.has(optionalValueId)) {
                  imageByOptionalValueId.set(optionalValueId, imageRow);
                }
              });

              if (!selectedActivePrice) {
                fallbackPriceCount += 1;
                if (CATALOG_DEBUG) {
                  console.warn("[CATALOG_DISPLAY] no active price, fallback to latest", {
                    productId,
                    variantId: selectedVariantId,
                    chosenPriceId: selectedPrice?.id,
                    validFrom: selectedPrice?.validFrom,
                    validTo: selectedPrice?.validTo,
                  });
                }
              }

              const originalPrice = getNumber(selectedPrice?.price, 0);
              const discountAmount = getNumber(selectedPrice?.discountPrice, 0);
              const salePrice = Math.max(0, originalPrice - discountAmount);

              const optionLinks = unwrapRows(optionLinkRes?.data);
              const seenOptionValueIds = new Set();
              const optionItems = [];
              optionLinks.forEach((link) => {
                const optionValueId = getVariantOptionValueId(link);
                if (optionValueId <= 0 || seenOptionValueIds.has(optionValueId)) return;
                seenOptionValueIds.add(optionValueId);

                const fromGlobalMap = optionalValueMap.get(optionValueId);
                const inlineOptionalValue = link?.optionalValue ?? link?.OptionalValue;
                const fallbackValue = (
                  link?.optionalValueName ??
                  link?.optionValueName ??
                  link?.value ??
                  link?.Value ??
                  ""
                ).trim();

                const baseOptionalValue = fromGlobalMap || inlineOptionalValue || {};
                const rawValue = getOptionValueText(baseOptionalValue) || fallbackValue;
                const optionLabel = cleanOptionLabel(rawValue) || `Option #${optionValueId}`;
                optionItems.push({
                  id: optionValueId,
                  label: optionLabel,
                });
              });

              const productName = normalizeText(product?.productName ?? product?.name ?? "");
              const rawDescription = (
                product?.shortDescription ??
                product?.description ??
                product?.productDescription ??
                "No product description available."
              )
                .toString()
                .trim();
              const description =
                rawDescription && !isGenericServerErrorText(rawDescription)
                  ? rawDescription
                  : "Sản phẩm chưa có mô tả.";
              const displayPrice = salePrice > 0 ? salePrice : originalPrice;
              const selectedVariant = activeVariants.find((row) => getVariantId(row) === selectedVariantId) || null;
              const availableStock = activeVariants.reduce((sum, row) => sum + getVariantQuantity(row), 0);
              const isSaleable = getProductHomeVisibility(product) && availableStock > 0;
              const baseItem = {
                id: productId,
                variantId: selectedVariantId,
                categoryId: getProductCategoryId(product),
                providerId: getProductProviderId(product),
                createdAt: getProductCreatedAt(product),
                isVisibleOnHome: getProductHomeVisibility(product),
                isHot: getProductIsHot(product),
                soldQuantity: getProductSoldQuantity(product),
                availableStock,
                selectedVariantStock: getVariantQuantity(selectedVariant),
                isSaleable,
                isOutOfStock: availableStock <= 0,
                productName,
                description,
                price: displayPrice,
                originalPrice,
                salePrice,
              };

              if (optionItems.length === 0) {
                return [
                  {
                    ...baseItem,
                    optionValueId: 0,
                    optionLabel: "",
                    image: resolveImageUrl(primaryImage?.url),
                    displayName: buildDisplayName(productName, ""),
                    tags: [],
                  },
                ];
              }

              return optionItems.map((option) => {
                const optionImage = imageByOptionalValueId.get(option.id) || primaryImage;
                return {
                  ...baseItem,
                  optionValueId: option.id,
                  optionLabel: option.label,
                  image: resolveImageUrl(optionImage?.url),
                  displayName: buildDisplayName(productName, option.label),
                  tags: [normalizeTagText(option.label)].filter(Boolean),
                };
              });
            } catch (error) {
              productErrorCount += 1;
              if (CATALOG_DEBUG) {
                console.error("[CATALOG_DISPLAY] product build failed", {
                  productId: getNumber(product?.productID ?? product?.id, 0),
                  productName: product?.productName,
                  error: getErrorMeta(error),
                });
              }
              return [];
            }
          })
        );

        if (!mounted) return;
        const finalRows = productRows.flat().filter(Boolean).filter((row) => Boolean(row?.isSaleable));
        if (CATALOG_DEBUG) {
          console.log("[CATALOG_DISPLAY] done", {
            inputProducts: products.length,
            inputActiveProducts: activeProducts.length,
            renderedProducts: finalRows.length,
            skipInvalidProductId,
            skipNoVariant,
            skipNoPrice,
            fallbackPriceCount,
            legacyVariantFallbackCount,
            productErrorCount,
          });
        }
        setDisplayProducts(finalRows);
      } catch (error) {
        if (!mounted) return;
        console.error("Cannot build catalog display products:", getErrorMeta(error));
        setDisplayProducts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDisplayProducts();

    return () => {
      mounted = false;
    };
  }, [products]);

  return { displayProducts, loading };
}
