import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "../../../components/home/header";
import Footer from "../../../components/home/Footer";
import useProducts from "../../../hooks/useProducts";
import useCategories from "../../../hooks/useCategories";
import useProvider from "../../../hooks/useProvider";
import useCatalogDisplayProducts from "../../../hooks/useCatalogDisplayProducts";
import HomeProductCard from "../../../components/home/HomeProductCard";
import HomeFilterSidebar from "../../../components/navigation/HomeFilterSidebar";
import NotifyMessage from "../../../components/notification/NotifyMessage";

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

const normalizeSearchText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

export default function SearchingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryFromUrl = String(searchParams.get("q") || "").trim();
  const hasQuery = queryFromUrl.length > 0;
  const normalizedQuery = normalizeSearchText(queryFromUrl);

  const [searchInput, setSearchInput] = useState(queryFromUrl);
  const [isDesktopFilterOpen, setIsDesktopFilterOpen] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState([PRICE_MIN_M, PRICE_MAX_M]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [selectedProviderIds, setSelectedProviderIds] = useState([]);
  const [sortBy, setSortBy] = useState(SORT_BY.NEWEST);
  const [page, setPage] = useState(1);

  const { products, loading: productsLoading } = useProducts();
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();
  const { providers, loading: providersLoading, error: providersError } = useProvider();
  const { displayProducts, loading } = useCatalogDisplayProducts(products);

  useEffect(() => {
    setSearchInput(queryFromUrl);
  }, [queryFromUrl]);

  const searchedProducts = useMemo(() => {
    if (!normalizedQuery) return [];

    return displayProducts.filter((product) => {
      const haystack = normalizeSearchText(
        `${product?.productName || ""} ${product?.optionLabel || ""} ${product?.description || ""}`
      );
      return haystack.includes(normalizedQuery);
    });
  }, [displayProducts, normalizedQuery]);

  const filteredProducts = useMemo(() => {
    const safeMinM = Math.max(PRICE_MIN_M, Math.min(PRICE_MAX_M, getNumber(priceRange?.[0], PRICE_MIN_M)));
    const safeMaxM = Math.max(safeMinM, Math.min(PRICE_MAX_M, getNumber(priceRange?.[1], PRICE_MAX_M)));
    const minPrice = safeMinM * 1_000_000;
    const maxPrice = safeMaxM * 1_000_000;
    const hasCategoryFilter = selectedCategoryIds.length > 0;
    const hasProviderFilter = selectedProviderIds.length > 0;

    return searchedProducts.filter((product) => {
      const priceValue = getNumber(product?.price, 0);
      const categoryId = getNumber(product?.categoryId, 0);
      const providerId = getNumber(product?.providerId, 0);

      const matchesPrice = priceValue >= minPrice && priceValue <= maxPrice;
      const matchesCategory = !hasCategoryFilter || selectedCategoryIds.includes(categoryId);
      const matchesProvider = !hasProviderFilter || selectedProviderIds.includes(providerId);

      return matchesPrice && matchesCategory && matchesProvider;
    });
  }, [searchedProducts, priceRange, selectedCategoryIds, selectedProviderIds]);

  const sortedProducts = useMemo(() => {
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

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(sortedProducts.length / ALL_PRODUCTS_PAGE_SIZE)),
    [sortedProducts.length]
  );

  useEffect(() => {
    setPage(1);
  }, [queryFromUrl, sortBy, priceRange, selectedCategoryIds, selectedProviderIds, displayProducts]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const pagedProducts = useMemo(() => {
    const startIndex = (page - 1) * ALL_PRODUCTS_PAGE_SIZE;
    return sortedProducts.slice(startIndex, startIndex + ALL_PRODUCTS_PAGE_SIZE);
  }, [page, sortedProducts]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const nextQuery = String(searchInput || "").trim();
    if (!nextQuery) {
      setSearchParams({});
      return;
    }
    setSearchParams({ q: nextQuery });
  };

  const handleClearAllFilters = () => {
    setPriceRange([PRICE_MIN_M, PRICE_MAX_M]);
    setSelectedCategoryIds([]);
    setSelectedProviderIds([]);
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

      <section className="border-b border-zinc-200 bg-white/90">
        <div className="mx-auto max-w-[1180px] px-4 py-8 md:px-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">Kết quả tìm kiếm</h1>
          <p className="mt-2 text-sm text-slate-500 md:text-base">
            {hasQuery ? `Từ khóa: "${queryFromUrl}"` : "Nhập từ khóa để bắt đầu tìm kiếm sản phẩm."}
          </p>

          <form onSubmit={handleSearchSubmit} className="mt-5 flex w-full max-w-2xl items-center gap-3">
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Nhập tên sản phẩm, tùy chọn hoặc mô tả..."
              className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-4 text-sm text-zinc-900 outline-none transition focus:border-zinc-900"
            />
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Tìm kiếm
            </button>
          </form>
        </div>
      </section>

      {!hasQuery ? (
        <section className="mx-auto max-w-[1180px] px-4 py-16 text-center md:px-6">
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 py-16 text-slate-500">
            Nhập từ khóa ở ô tìm kiếm để xem sản phẩm phù hợp.
          </div>
        </section>
      ) : (
        <section className="relative py-10 md:py-14">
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
              onChangePriceRange={setPriceRange}
              selectedCategoryIds={selectedCategoryIds}
              selectedProviderIds={selectedProviderIds}
              onChangeCategoryIds={setSelectedCategoryIds}
              onChangeProviderIds={setSelectedProviderIds}
              onClearAll={handleClearAllFilters}
              resultCount={sortedProducts.length}
              minPriceMillion={PRICE_MIN_M}
              maxPriceMillion={PRICE_MAX_M}
            />

            <div className="min-w-0 flex-1 xl:mx-auto xl:max-w-[1180px]">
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
                  <label htmlFor="search-sort" className="text-sm font-medium text-zinc-700">
                    Sắp xếp theo
                  </label>
                  <select
                    id="search-sort"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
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

              {productsLoading || loading ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/75 py-16 text-center text-sm font-medium text-slate-500 animate-pulse">
                  Đang tải sản phẩm...
                </div>
              ) : sortedProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/75 py-16 text-center text-sm font-medium text-slate-500">
                  Không tìm thấy sản phẩm phù hợp với từ khóa "{queryFromUrl}".
                </div>
              ) : (
                <section className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-xl font-bold text-slate-900 md:text-2xl">Sản phẩm tìm thấy</h2>
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Trang {page}/{totalPages}
                    </span>
                  </div>

                  <div className="grid min-w-0 grid-cols-1 gap-8 md:grid-cols-2 2xl:grid-cols-3">
                    {pagedProducts.map((product) => (
                      <HomeProductCard
                        key={`${product.id}-${product.variantId}-${product.optionValueId ?? 0}`}
                        product={product}
                      />
                    ))}
                  </div>

                  <div className="mt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                      disabled={page <= 1}
                      className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Trang trước
                    </button>
                    <span className="text-sm font-semibold text-slate-700">
                      {page} / {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                      disabled={page >= totalPages}
                      className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Trang sau
                    </button>
                  </div>
                </section>
              )}
            </div>
          </div>
        </section>
      )}
      <Footer />
    </div>
  );
}
