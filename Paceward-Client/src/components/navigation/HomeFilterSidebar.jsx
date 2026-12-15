import React, { useMemo, useState } from "react";
import { Drawer, Slider } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import FilterListIcon from "@mui/icons-material/FilterList";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

const DEFAULT_PRICE_MIN_M = 0;
const DEFAULT_PRICE_MAX_M = 200;
const LIST_PREVIEW_COUNT = 5;

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const mapCategoryOptions = (categories = []) =>
  (Array.isArray(categories) ? categories : [])
    .map((row) => ({
      id: toNumber(row?.id ?? row?.categoryID ?? row?.CategoryID, 0),
      name: (row?.name ?? row?.categoryName ?? row?.CategoryName ?? "").toString().trim(),
    }))
    .filter((row) => row.id > 0 && row.name)
    .sort((a, b) => a.name.localeCompare(b.name, "vi-VN"));

const mapProviderOptions = (providers = []) =>
  (Array.isArray(providers) ? providers : [])
    .map((row) => ({
      id: toNumber(row?.id ?? row?.providerID ?? row?.ProviderID, 0),
      name: (row?.name ?? row?.providerName ?? row?.ProviderName ?? "").toString().trim(),
    }))
    .filter((row) => row.id > 0 && row.name)
    .sort((a, b) => a.name.localeCompare(b.name, "vi-VN"));

const toggleSelection = (list, value) => {
  if (!Array.isArray(list)) return [value];
  if (list.includes(value)) return list.filter((item) => item !== value);
  return [...list, value];
};

const getSafeRange = (range, minPriceMillion, maxPriceMillion) => {
  if (!Array.isArray(range) || range.length !== 2) return [minPriceMillion, maxPriceMillion];
  const min = Math.max(minPriceMillion, Math.min(maxPriceMillion, toNumber(range[0], minPriceMillion)));
  const max = Math.max(min, Math.min(maxPriceMillion, toNumber(range[1], maxPriceMillion)));
  return [min, max];
};

function CheckboxRow({ checked, label, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-zinc-900 transition hover:text-black">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-5 w-5 rounded border border-zinc-300 accent-black"
      />
      <span className="text-[15px] leading-6">{label}</span>
    </label>
  );
}

function SectionBlock({ title, isOpen, onToggle, children }) {
  return (
    <section className="border-b border-zinc-200 py-4">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between text-left font-semibold text-zinc-900"
      >
        <span className="text-[17px]">{title}</span>
        {isOpen ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
      </button>
      {isOpen ? <div className="pt-3">{children}</div> : null}
    </section>
  );
}

function SidebarContent({
  priceRange,
  onChangePriceRange,
  selectedCategoryIds,
  selectedProviderIds,
  onChangeCategoryIds,
  onChangeProviderIds,
  onClearAll,
  resultCount,
  categories,
  providers,
  categoriesLoading,
  providersLoading,
  showClose,
  onClose,
  minPriceMillion,
  maxPriceMillion,
}) {
  const categoryOptions = useMemo(() => mapCategoryOptions(categories), [categories]);
  const providerOptions = useMemo(() => mapProviderOptions(providers), [providers]);
  const safeRange = getSafeRange(priceRange, minPriceMillion, maxPriceMillion);
  const [openSections, setOpenSections] = useState({
    price: true,
    category: true,
    provider: true,
  });
  const [showMoreCategory, setShowMoreCategory] = useState(false);
  const [showMoreProvider, setShowMoreProvider] = useState(false);

  const visibleCategoryOptions = showMoreCategory
    ? categoryOptions
    : categoryOptions.slice(0, LIST_PREVIEW_COUNT);
  const visibleProviderOptions = showMoreProvider
    ? providerOptions
    : providerOptions.slice(0, LIST_PREVIEW_COUNT);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
        <div className="flex items-center gap-2 text-zinc-900">
          <FilterListIcon fontSize="small" />
          <h3 className="text-base font-semibold">Bộ lọc sản phẩm</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold uppercase tracking-wide text-zinc-600 transition hover:text-zinc-900"
          >
            Xóa tất cả
          </button>
          {showClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100"
              aria-label="Đóng bộ lọc"
            >
              <CloseIcon fontSize="small" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-5">
        <SectionBlock title="Khoảng giá" isOpen={openSections.price} onToggle={() => toggleSection("price")}>
          <p className="text-sm font-semibold text-zinc-700">
            {safeRange[0]} triệu - {safeRange[1]} triệu
          </p>
          <Slider
            value={safeRange}
            onChange={(_, nextValue) => {
              if (Array.isArray(nextValue)) {
                onChangePriceRange(getSafeRange(nextValue, minPriceMillion, maxPriceMillion));
              }
            }}
            valueLabelDisplay="auto"
            valueLabelFormat={(value) => `${value}tr`}
            min={minPriceMillion}
            max={maxPriceMillion}
            step={1}
            disableSwap
            sx={{
              mt: 1,
              px: 0.5,
              color: "#111827",
              "& .MuiSlider-thumb": { borderRadius: "999px" },
            }}
          />
        </SectionBlock>

        <SectionBlock title="Danh mục" isOpen={openSections.category} onToggle={() => toggleSection("category")}>
          {categoriesLoading ? (
            <p className="text-sm text-zinc-500">Đang tải danh mục...</p>
          ) : categoryOptions.length === 0 ? (
            <p className="text-sm text-zinc-500">Chưa có danh mục.</p>
          ) : (
            <>
              <div className="space-y-0.5">
                {visibleCategoryOptions.map((option) => (
                  <CheckboxRow
                    key={option.id}
                    label={option.name}
                    checked={selectedCategoryIds.includes(option.id)}
                    onChange={() => onChangeCategoryIds(toggleSelection(selectedCategoryIds, option.id))}
                  />
                ))}
              </div>
              {categoryOptions.length > LIST_PREVIEW_COUNT ? (
                <button
                  type="button"
                  onClick={() => setShowMoreCategory((prev) => !prev)}
                  className="mt-2 text-base text-zinc-700 transition hover:text-zinc-900"
                >
                  {showMoreCategory ? "Thu gọn" : "+ Thêm"}
                </button>
              ) : null}
            </>
          )}
        </SectionBlock>

        <SectionBlock title="Nhà cung cấp" isOpen={openSections.provider} onToggle={() => toggleSection("provider")}>
          {providersLoading ? (
            <p className="text-sm text-zinc-500">Đang tải nhà cung cấp...</p>
          ) : providerOptions.length === 0 ? (
            <p className="text-sm text-zinc-500">Chưa có nhà cung cấp.</p>
          ) : (
            <>
              <div className="space-y-0.5">
                {visibleProviderOptions.map((option) => (
                  <CheckboxRow
                    key={option.id}
                    label={option.name}
                    checked={selectedProviderIds.includes(option.id)}
                    onChange={() => onChangeProviderIds(toggleSelection(selectedProviderIds, option.id))}
                  />
                ))}
              </div>
              {providerOptions.length > LIST_PREVIEW_COUNT ? (
                <button
                  type="button"
                  onClick={() => setShowMoreProvider((prev) => !prev)}
                  className="mt-2 text-base text-zinc-700 transition hover:text-zinc-900"
                >
                  {showMoreProvider ? "Thu gọn" : "+ Thêm"}
                </button>
              ) : null}
            </>
          )}
        </SectionBlock>
      </div>

      <div className="border-t border-zinc-200 px-5 py-3">
        <p className="text-sm text-zinc-600">
          Kết quả: <span className="font-semibold text-zinc-900">{resultCount}</span> sản phẩm
        </p>
      </div>
    </div>
  );
}

export default function HomeFilterSidebar({
  isDesktopOpen,
  isMobileOpen,
  onCloseMobile,
  categories,
  providers,
  categoriesLoading = false,
  providersLoading = false,
  priceRange,
  onChangePriceRange,
  selectedCategoryIds,
  selectedProviderIds,
  onChangeCategoryIds,
  onChangeProviderIds,
  onClearAll,
  resultCount,
  minPriceMillion = DEFAULT_PRICE_MIN_M,
  maxPriceMillion = DEFAULT_PRICE_MAX_M,
}) {
  return (
    <>
      <div
        className={`hidden shrink-0 overflow-hidden transition-[width] duration-500 ease-in-out md:block ${
          isDesktopOpen ? "w-[380px]" : "w-0"
        }`}
      >
        <div
          className={`sticky top-20 h-[calc(100vh-5.25rem)] border-r bg-white transition-opacity duration-300 ${
            isDesktopOpen
              ? "border-zinc-200 opacity-100 pointer-events-auto"
              : "border-transparent opacity-0 pointer-events-none"
          }`}
        >
          <SidebarContent
            priceRange={priceRange}
            onChangePriceRange={onChangePriceRange}
            selectedCategoryIds={selectedCategoryIds}
            selectedProviderIds={selectedProviderIds}
            onChangeCategoryIds={onChangeCategoryIds}
            onChangeProviderIds={onChangeProviderIds}
            onClearAll={onClearAll}
            resultCount={resultCount}
            categories={categories}
            providers={providers}
            categoriesLoading={categoriesLoading}
            providersLoading={providersLoading}
            showClose={false}
            onClose={onCloseMobile}
            minPriceMillion={minPriceMillion}
            maxPriceMillion={maxPriceMillion}
          />
        </div>
      </div>

      <Drawer
        anchor="left"
        open={isMobileOpen}
        onClose={onCloseMobile}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: 320,
            maxWidth: "85vw",
          },
        }}
      >
        <SidebarContent
          priceRange={priceRange}
          onChangePriceRange={onChangePriceRange}
          selectedCategoryIds={selectedCategoryIds}
          selectedProviderIds={selectedProviderIds}
          onChangeCategoryIds={onChangeCategoryIds}
          onChangeProviderIds={onChangeProviderIds}
          onClearAll={onClearAll}
          resultCount={resultCount}
          categories={categories}
          providers={providers}
          categoriesLoading={categoriesLoading}
          providersLoading={providersLoading}
          showClose
          onClose={onCloseMobile}
          minPriceMillion={minPriceMillion}
          maxPriceMillion={maxPriceMillion}
        />
      </Drawer>
    </>
  );
}
