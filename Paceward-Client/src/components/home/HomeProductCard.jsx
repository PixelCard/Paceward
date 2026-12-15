﻿import React from "react";
import { Link } from "react-router-dom";

const MILLION = 1_000_000;
const BILLION = 1_000_000_000;

const formatCompactNumber = (value, maxFractionDigits = 2) =>
  Number(value)
    .toFixed(maxFractionDigits)
    .replace(/\.?0+$/, "");

const formatPrice = (value) => {
  const safeValue = Math.max(0, Number(value) || 0);

  if (safeValue < MILLION) {
    return `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(safeValue)} đ`;
  }

  if (safeValue < BILLION) {
    return `${formatCompactNumber(safeValue / MILLION)} Triệu`;
  }

  return `${formatCompactNumber(safeValue / BILLION)} Tỷ`;
};

export default function HomeProductCard({ product }) {
  if (!product) return null;

  const tags = Array.isArray(product.tags) ? product.tags.filter(Boolean) : [];
  const description = String(product.description || "").trim() || "No product description available.";
  const title = String(product.displayName || "San pham").replace(/\s+/g, " ").trim();
  const originalPrice = Math.max(0, Number(product.originalPrice ?? product.price ?? 0) || 0);
  const salePrice = Math.max(0, Number(product.salePrice ?? product.price ?? originalPrice) || 0);
  const hasDiscount = originalPrice > salePrice;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - salePrice) / originalPrice) * 100) : 0;
  const imageSrc = product.image || "https://via.placeholder.com/400x300?text=No+Image";
  const isHot = Boolean(product.isHot);
  const isBestSeller = Boolean(product.isBestSeller);
  const isOutOfStock = Boolean(product.isOutOfStock);
  const ctaLabel = isOutOfStock ? "Xem chi tiết" : "Mua hàng";

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_16px_30px_-16px_rgba(15,23,42,0.28),0_8px_14px_-10px_rgba(15,23,42,0.22)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_22px_36px_-16px_rgba(15,23,42,0.34),0_10px_16px_-10px_rgba(15,23,42,0.26)]">
      <div className="relative flex h-[250px] w-full items-center justify-center overflow-hidden rounded-t-xl bg-gradient-to-br from-[#7B73A6] to-[#4D4669]">
        <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2">
          {isHot && (
            <span className="rounded-full bg-rose-500 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg shadow-rose-900/20">
              Hàng hot
            </span>
          )}
          {isBestSeller && (
            <span className="rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-950 shadow-lg shadow-amber-900/20">
              Bán chạy
            </span>
          )}
          {isOutOfStock && (
            <span className="rounded-full bg-slate-900 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg shadow-slate-950/20">
              Cháy hàng
            </span>
          )}
        </div>

        <button
          type="button"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-[#786fb2]/80 text-white shadow-lg shadow-black/20 backdrop-blur-md transition-all duration-200 hover:bg-[#877cc5] active:scale-95"
          aria-label="Add to favorites"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.25}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
            />
          </svg>
        </button>

        <Link
          to={`/productdetail?id=${product.id}`}
          className="relative z-10 w-[85%] pb-4 transition-all duration-500 ease-out group-hover:-translate-y-3 group-hover:-rotate-6 group-hover:scale-110"
        >
          <img
            src={imageSrc}
            alt={product.displayName || "Product"}
            className="object-contain w-full h-full drop-shadow-2xl"
            onError={(event) => {
              event.currentTarget.src = "https://via.placeholder.com/400x300?text=No+Image";
            }}
          />
        </Link>
      </div>

      <div className="relative z-20 flex flex-1 flex-col border-t border-zinc-100 bg-white p-5">
        <Link
          to={`/productdetail?id=${product.id}`}
          className="line-clamp-2 text-[1.2rem] font-extrabold leading-[1.25] tracking-tight text-zinc-900 transition-colors hover:text-[#5A517B]"
        >
          {title}
        </Link>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-zinc-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500"
            >
              {tag}
            </span>
          ))}
        </div>

        <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-zinc-500">{description}</p>

        <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5 pt-5">
          <div className="flex min-w-0 flex-col">
            <span className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">Price</span>
            <div className="flex h-6 items-center gap-1.5">
              {hasDiscount ? (
                <>
                  <span className="text-[12px] font-semibold leading-none text-zinc-400 line-through">
                    {formatPrice(originalPrice)}
                  </span>
                  <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">
                    -{discountPercent}%
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[12px] font-semibold leading-none text-zinc-400 line-through">
                    <span aria-hidden="true" className="invisible">
                      {formatPrice(originalPrice)}
                    </span>
                  </span>
                  <span aria-hidden="true" className="invisible rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">
                    -00%
                  </span>
                </>
              )}
            </div>
            <span className="mt-0.5 line-clamp-2 max-w-full whitespace-normal break-all text-[1.45rem] font-extrabold leading-tight tracking-tight text-zinc-900">
              {formatPrice(salePrice)}
            </span>
          </div>

          <Link
            to={`/productdetail?id=${product.id}`}
            className="inline-flex h-10 min-w-[118px] items-center justify-center rounded-lg bg-[#5A517B] px-4 text-[0.95rem] font-semibold text-white shadow-md shadow-[#5A517B]/25 transition-all hover:bg-[#463F61] hover:shadow-lg hover:shadow-[#5A517B]/35"
          >
            {ctaLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}
