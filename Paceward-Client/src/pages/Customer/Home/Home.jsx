import React, { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../../components/home/header";
import Footer from "../../../components/home/Footer";
import BannerImage from "../../../assets/bannershoe.png";

import useProducts from "../../../hooks/useProducts";
import useCatalogDisplayProducts from "../../../hooks/useCatalogDisplayProducts";
import HomeProductCard from "../../../components/home/HomeProductCard";

import { Button } from "@/components/ui/button";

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
 
  if (createdAtDiff !== 0) 
    return createdAtDiff;

  const variantDiff = getNumber(b?.variantId, 0) - getNumber(a?.variantId, 0);
  if (variantDiff !== 0) 
    return variantDiff;

  const optionValueDiff = getNumber(b?.optionValueId, 0) - getNumber(a?.optionValueId, 0);
  if (optionValueDiff !== 0) return optionValueDiff;
  return getNumber(b?.id, 0) - getNumber(a?.id, 0);
};

const ALL_PRODUCTS_PAGE_SIZE = 12;
const TOP_NEWEST_LIMIT = 20;
const SORT_BY = Object.freeze({
  NEWEST: "newest",
  PRICE_ASC: "price-asc",
  PRICE_DESC: "price-desc",
  NAME_ASC: "name-asc",
  NAME_DESC: "name-desc",
});

export default function HomePage() {
  const { products, loading: productsLoading } = useProducts();
  const { displayProducts, loading } = useCatalogDisplayProducts(products);
  const [sortBy, setSortBy] = useState(SORT_BY.NEWEST);
  const [allProductsPage, setAllProductsPage] = useState(1);

  const homeVisibleProducts = React.useMemo(() => displayProducts, [displayProducts]);

  const sortedProducts = React.useMemo(() => {
    const rows = [...homeVisibleProducts];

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
  }, [homeVisibleProducts, sortBy]);

  const top20NewestProducts = React.useMemo(
    () => [...homeVisibleProducts].sort(compareProductsByNewest).slice(0, TOP_NEWEST_LIMIT),
    [homeVisibleProducts]
  );

  const hotProducts = React.useMemo(
    () => homeVisibleProducts.filter((product) => Boolean(product?.isHot)).sort(compareProductsByNewest).slice(0, 8),
    [homeVisibleProducts]
  );

  const bestSellerProducts = React.useMemo(
    () =>
      [...homeVisibleProducts]
        .filter((product) => getNumber(product?.soldQuantity, 0) > 0)
        .sort(
          (a, b) =>
            getNumber(b?.soldQuantity, 0) - getNumber(a?.soldQuantity, 0) || compareProductsByNewest(a, b)
        )
        .slice(0, 8)
        .map((product) => ({ ...product, isBestSeller: true })),
    [homeVisibleProducts]
  );

  const totalAllProductsPages = React.useMemo(
    () => Math.max(1, Math.ceil(sortedProducts.length / ALL_PRODUCTS_PAGE_SIZE)),
    [sortedProducts.length]
  );

  const currentPage = Math.min(allProductsPage, totalAllProductsPages);

  const pagedAllProducts = React.useMemo(() => {
    const startIndex = (currentPage - 1) * ALL_PRODUCTS_PAGE_SIZE;
    return sortedProducts.slice(startIndex, startIndex + ALL_PRODUCTS_PAGE_SIZE);
  }, [currentPage, sortedProducts]);

  const handleChangeSort = (nextSortBy) => {
    setSortBy(nextSortBy);
    setAllProductsPage(1);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#f8fbff_0%,#f3f6fb_45%,#eef2f7_100%)]">
      <Header />

      <section className="duration-500 ease-out bg-white border-b border-gray-200 animate-in fade-in">
        <div className="grid items-center max-w-6xl grid-cols-1 gap-12 px-6 py-20 mx-auto md:grid-cols-2">
          <div>
            <h1 className="mb-6 text-4xl font-extrabold leading-tight text-gray-900 md:text-5xl">
              Bước chân thành thị
              <br />
              <span className="text-blue-600">Phong cách Paceward</span>
            </h1>
            <p className="max-w-xl mb-8 text-base text-gray-500 md:text-lg">
              Khám phá những mẫu giày hiện đại, bền bỉ và thoải mái, được thiết kế cho nhịp sống năng động mỗi ngày.
            </p>
            <div className="flex gap-4">
              <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700">
                <Link to="/browse">Mua ngay</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/browse">Tìm hiểu thêm</Link>
              </Button>
            </div>
          </div>

          <div className="justify-end hidden md:flex">
            <img
              src={BannerImage}
              alt="Paceward Banner"
              className="object-cover w-full h-auto max-w-md bg-gray-50 rounded-xl"
            />
          </div>
        </div>
      </section>

      <section className="relative py-16 md:py-20">
        <div className="absolute w-40 h-40 rounded-full pointer-events-none -left-8 top-12 bg-blue-200/30 blur-3xl" />
        <div className="absolute rounded-full pointer-events-none -right-10 top-20 h-44 w-44 bg-rose-200/20 blur-3xl" />

        <div className="relative mx-auto w-full max-w-[1180px] px-4 md:px-6">
          <div className="space-y-0">
            <div className="mb-8 flex flex-wrap items-center justify-end gap-3 border-b border-zinc-200 px-1 pb-5">
              <div className="flex items-center gap-2">
                <label htmlFor="home-sort" className="text-sm font-medium text-zinc-700">
                  Sắp xếp theo
                </label>
                <select
                  id="home-sort"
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
            ) : homeVisibleProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/75 py-16 text-center text-sm font-medium text-slate-500">
                Chưa có sản phẩm để hiển thị
              </div>
            ) : (
              <div className="space-y-12">
                {hotProducts.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="text-xl font-bold text-slate-900 md:text-2xl">Hàng hot</h3>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {hotProducts.length} sản phẩm
                      </span>
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {hotProducts.map((product) => (
                        <HomeProductCard
                          key={`hot-${product.id}-${product.variantId}-${product.optionValueId ?? 0}`}
                          product={product}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {bestSellerProducts.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="text-xl font-bold text-slate-900 md:text-2xl">Hàng bán chạy</h3>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {bestSellerProducts.length} sản phẩm
                      </span>
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {bestSellerProducts.map((product) => (
                        <HomeProductCard
                          key={`best-${product.id}-${product.variantId}-${product.optionValueId ?? 0}`}
                          product={product}
                        />
                      ))}
                    </div>
                  </section>
                )}

                <section className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-xl font-bold text-slate-900 md:text-2xl">20 sản phẩm mới nhất</h3>
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {top20NewestProducts.length}/{TOP_NEWEST_LIMIT}
                    </span>
                  </div>

                  {top20NewestProducts.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/75 py-16 text-center text-sm font-medium text-slate-500">
                      Chưa có sản phẩm mới để hiển thị.
                    </div>
                  ) : (
                    <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {top20NewestProducts.map((product) => (
                        <HomeProductCard
                          key={`top-${product.id}-${product.variantId}-${product.optionValueId ?? 0}`}
                          product={product}
                        />
                      ))}
                    </div>
                  )}
                </section>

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
                      Chưa có sản phẩm để hiển thị.
                    </div>
                  ) : (
                    <>
                      <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
      </section>
      <Footer />
    </div>
  );
}
