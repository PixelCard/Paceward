import React, { useState } from "react";
import Header from "../../../components/home/header";
import Footer from "../../../components/home/Footer";

import useProducts from "../../../hooks/useProducts";
import useCategories from "../../../hooks/useCategories";
import useProvider from "../../../hooks/useProvider";
import useCatalogDisplayProducts from "../../../hooks/useCatalogDisplayProducts";
import HomeProductCard from "../../../components/home/HomeProductCard";
import HomeFilterSidebar from "../../../components/navigation/HomeFilterSidebar";
import NotifyMessage from "../../../components/notification/NotifyMessage";

const getNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toTimestamp = (value, fallback = 0) => {
  if (!value) return fallback;
  const ts = new Date(value).getTime();
  return Number.isFinite(ts) ? ts : fallback;
};

const compareProductsByNewest = (a, b) => {
  const createdAtDiff = toTimestamp(b?.createdAt, 0) - toTimestamp(a?.createdAt, 0);
  if (createdAtDiff !== 0) return createdAtDiff;
  const variantDiff = getNumber(b?.variantId, 0) - getNumber(a?.variantId, 0);
  if (variantDiff !== 0) return variantDiff;
  const optionValueDiff = getNumber(b?.optionValueId, 0) - getNumber(a?.optionValueId, 0);
  if (optionValueDiff !== 0) return optionValueDiff;
  return getNumber(b?.id, 0) - getNumber(a?.id, 0);
};

const PRICE_MIN_M = 0;
const PRICE_MAX_M = 200;
const ALL_PRODUCTS_PAGE_SIZE = 12;
const SORT_BY = Object.freeze({
  NEWEST: "newest",
  PRICE_ASC: "price-asc",
  PRICE_DESC: "price-desc",
  NAME_ASC: "name-asc",
  NAME_DESC: "name-desc",
});

export default function DiscoverPage() {
  const { products, loading: productsLoading } = useProducts();
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();
  const { providers, loading: providersLoading, error: providersError } = useProvider();
  const { displayProducts, loading } = useCatalogDisplayProducts(products);
  const [isDesktopFilterOpen, setIsDesktopFilterOpen] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState([PRICE_MIN_M, PRICE_MAX_M]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [selectedProviderIds, setSelectedProviderIds] = useState([]);
  const [sortBy, setSortBy] = useState(SORT_BY.NEWEST);
  const [allProductsPage, setAllProductsPage] = useState(1);

  const filteredProducts = React.useMemo(() => {
    const safeMinM = Math.max(PRICE_MIN_M, Math.min(PRICE_MAX_M, getNumber(priceRange?.[0], PRICE_MIN_M)));
    const safeMaxM = Math.max(safeMinM, Math.min(PRICE_MAX_M, getNumber(priceRange?.[1], PRICE_MAX_M)));
    const minPrice = safeMinM * 1_000_000;
    const maxPrice = safeMaxM * 1_000_000;
    const hasCategoryFilter = selectedCategoryIds.length > 0;
    const hasProviderFilter = selectedProviderIds.length > 0;

    return displayProducts.filter((product) => {
      const priceValue = getNumber(product?.price, 0);
      const categoryId = getNumber(product?.categoryId, 0);
      const providerId = getNumber(product?.providerId, 0);

      const matchesPrice = priceValue >= minPrice && priceValue <= maxPrice;

      const matchesCategory = !hasCategoryFilter || selectedCategoryIds.includes(categoryId);
      const matchesProvider = !hasProviderFilter || selectedProviderIds.includes(providerId);

      return matchesPrice && matchesCategory && matchesProvider;
    });
  }, [displayProducts, priceRange, selectedCategoryIds, selectedProviderIds]);

  const sortedProducts = React.useMemo(() => {
    const rows = [...filteredProducts];

    rows.sort((a, b) => {
      if (sortBy === SORT_BY.PRICE_ASC) {
        return getNumber(a?.price, 0) - getNumber(b?.price, 0);
      }

      if (sortBy === SORT_BY.PRICE_DESC) {
        return getNumber(b?.price, 0) - getNumber(a?.price, 0);
      }

      if (sortBy === SORT_BY.NAME_ASC) {
        return String(a?.displayName || "").localeCompare(String(b?.displayName || ""), "vi-VN", {
          sensitivity: "base",
        });
      }

      if (sortBy === SORT_BY.NAME_DESC) {
        return String(b?.displayName || "").localeCompare(String(a?.displayName || ""), "vi-VN", {
          sensitivity: "base",
        });
      }

      return compareProductsByNewest(a, b);
    });

    return rows;
  }, [filteredProducts, sortBy]);

  const totalAllProductsPages = React.useMemo(
    () => Math.max(1, Math.ceil(sortedProducts.length / ALL_PRODUCTS_PAGE_SIZE)),
    [sortedProducts.length]
  );

  const currentPage = Math.min(allProductsPage, totalAllProductsPages);

  const pagedAllProducts = React.useMemo(() => {
    const startIndex = (currentPage - 1) * ALL_PRODUCTS_PAGE_SIZE;
    return sortedProducts.slice(startIndex, startIndex + ALL_PRODUCTS_PAGE_SIZE);
  }, [currentPage, sortedProducts]);

  const handleClearAllFilters = () => {
    setPriceRange([PRICE_MIN_M, PRICE_MAX_M]);
    setSelectedCategoryIds([]);
    setSelectedProviderIds([]);
    setAllProductsPage(1);
  };

  const handleChangePriceRange = (nextRange) => {
    setPriceRange(nextRange);
    setAllProductsPage(1);
  };

  const handleChangeCategoryIds = (nextIds) => {
    setSelectedCategoryIds(nextIds);
    setAllProductsPage(1);
  };

  const handleChangeProviderIds = (nextIds) => {
    setSelectedProviderIds(nextIds);
    setAllProductsPage(1);
  };

  const handleChangeSort = (nextSortBy) => {
    setSortBy(nextSortBy);
    setAllProductsPage(1);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#f8fbff_0%,#f3f6fb_45%,#eef2f7_100%)]">
      <Header />
      <NotifyMessage
        message={categoriesError}
        type="error"
        dedupeKey={categoriesError ? `categories:${categoriesError}` : "categories:none"}
      />
      <NotifyMessage
        message={providersError}
        type="error"
        dedupeKey={providersError ? `providers:${providersError}` : "providers:none"}
      />

      <section className="relative py-16 md:py-20">
        <div className="absolute w-40 h-40 rounded-full pointer-events-none -left-8 top-12 bg-blue-200/30 blur-3xl" />
        <div className="absolute rounded-full pointer-events-none -right-10 top-20 h-44 w-44 bg-rose-200/20 blur-3xl" />

        <div className="relative mx-auto flex w-full max-w-[1560px] flex-col gap-8 px-4 md:px-6 xl:flex-row xl:items-start xl:pl-0">
          <HomeFilterSidebar
            isDesktopOpen={isDesktopFilterOpen}
            isMobileOpen={isMobileFilterOpen}
            onCloseMobile={() => setIsMobileFilterOpen(false)}
            categories={categories}
            providers={providers}
            categoriesLoading={categoriesLoading}
            providersLoading={providersLoading}
            priceRange={priceRange}
            onChangePriceRange={handleChangePriceRange}
            selectedCategoryIds={selectedCategoryIds}
            selectedProviderIds={selectedProviderIds}
            onChangeCategoryIds={handleChangeCategoryIds}
            onChangeProviderIds={handleChangeProviderIds}
            onClearAll={handleClearAllFilters}
            resultCount={sortedProducts.length}
            minPriceMillion={PRICE_MIN_M}
            maxPriceMillion={PRICE_MAX_M}
          />

          <div className="min-w-0 flex-1 xl:mx-auto xl:max-w-[1180px]">
            <div className="space-y-0">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-1 pb-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsDesktopFilterOpen((prev) => !prev)}
                    className="hidden items-center gap-2 rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 transition hover:border-zinc-900 md:inline-flex"
                  >
                    {isDesktopFilterOpen ? "Ẩn bộ lọc" : "Hiện bộ lọc"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 transition hover:border-zinc-900 md:hidden"
                  >
                    Bộ lọc
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="discover-sort" className="text-sm font-medium text-zinc-700">
                    Sắp xếp theo
                  </label>
                  <select
                    id="discover-sort"
                    value={sortBy}
                    onChange={(event) => handleChangeSort(event.target.value)}
                    className="h-10 rounded-full border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 outline-none transition focus:border-zinc-900"
                  >
                    <option value={SORT_BY.NEWEST}>Mới nhất</option>
                    <option value={SORT_BY.PRICE_ASC}>Giá thấp đến cao</option>
                    <option value={SORT_BY.PRICE_DESC}>Giá cao đến thấp</option>
                    <option value={SORT_BY.NAME_ASC}>Tên A-Z</option>
                    <option value={SORT_BY.NAME_DESC}>Tên Z-A</option>
                  </select>
                </div>
              </div>

              <div className="mb-8 space-y-3 px-1">
                <span className="inline-flex px-3 py-1 text-xs font-semibold tracking-wide text-blue-700 border border-blue-200 rounded-full bg-blue-50"></span>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Hãy thử sản phẩm của chúng tôi</h2>
                <p className="max-w-3xl text-sm leading-6 text-slate-500 md:text-base"></p>
              </div>

              {productsLoading || loading ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/75 py-16 text-center text-sm font-medium text-slate-500 animate-pulse">Đang tải sản phẩm...</div>
              ) : displayProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/75 py-16 text-center text-sm font-medium text-slate-500">
                  Chưa có sản phẩm để hiển thị
                </div>
              ) : (
                <div className="space-y-12">
                  <section className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="text-xl font-bold text-slate-900 md:text-2xl">Tất cả sản phẩm</h3>
                      {sortedProducts.length > 0 && (
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Trang {currentPage}/{totalAllProductsPages}
                        </span>
                      )}
                    </div>

                    {sortedProducts.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/75 py-16 text-center text-sm font-medium text-slate-500">
                        Không có sản phẩm phù hợp bộ lọc.
                      </div>
                    ) : (
                      <>
                        <div className="grid min-w-0 grid-cols-1 gap-8 md:grid-cols-2 2xl:grid-cols-3">
                          {pagedAllProducts.map((product) => (
                            <HomeProductCard
                              key={`${product.id}-${product.variantId}-${product.optionValueId ?? 0}`}
                              product={product}
                            />
                          ))}
                        </div>

                        <div className="mt-2 flex items-center justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => setAllProductsPage((prev) => Math.max(1, prev - 1))}
                            disabled={currentPage <= 1}
                            className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Trang trước
                          </button>
                          <span className="text-sm font-semibold text-slate-700">
                            {currentPage} / {totalAllProductsPages}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAllProductsPage((prev) => Math.min(totalAllProductsPages, prev + 1))}
                            disabled={currentPage >= totalAllProductsPages}
                            className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Trang sau
                          </button>
                        </div>
                      </>
                    )}
                  </section>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

