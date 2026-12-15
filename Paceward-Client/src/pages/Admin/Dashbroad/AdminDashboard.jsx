import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Sidebar from "../../../components/navigation/Sidebar";
import { useAuth } from "../../../Context/AuthProvider";
import ProductManagement from "../Provider-Category/ProviderManagement"
import CategoryPage from "../Provider-Category/CategoryPage";
import AccountsPage from "../Account/AccountsPage";
import RolesPage from "../Account/RolesPage";
import ProductPage from "../Product/ProductPage";
import InactiveProductsPage from "../Product/InactiveProductsPage";
import CustomerManagement from "../Account/CustomerManagement";
import OrderManagement from "../Order/OrderManagement";
import RevenueStatisticsPage from "../Statistics/RevenueStatisticsPage";
import VoucherCampaignPage from "../Promotion/VoucherCampaignPage";
import ProductQuestionsPage from "../Question/ProductQuestionsPage";

// --- 1. KHAI BÁO DỮ LIỆU TĨNH ---
// (Giữ nguyên phần khai báo dữ liệu của bạn ở đây để code gọn)

const cardsProduct = [
  {
    title: "Sản phẩm",
    desc: "Quản lý danh mục sản phẩm",
    href: "/Admin/Product/Index",
    bg: "bg-blue-100",
    iconColor: "text-blue-600",
    iconPath: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  },
  {
    title: "Biến thể sản phẩm",
    desc: "Quản lý các biến thể sản phẩm",
    href: "/Admin/ProductVariant/Index",
    bg: "bg-green-100",
    iconColor: "text-green-600",
    iconPath: "M3 5h8v6H3V5Zm10 0h8v6h-8V5ZM3 13h8v6H3v-6Zm10 0h8v6h-8v-6Z",
  },
  {
    title: "Loại tùy chọn",
    desc: "Quản lý các loại tùy chọn",
    href: "/Admin/OptionType/Index",
    bg: "bg-purple-100",
    iconColor: "text-purple-600",
    iconPath: "M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h16v2H4v-2z",
  },
  {
    title: "Giá trị tùy chọn",
    desc: "Quản lý giá trị tùy chọn",
    href: "/Admin/OptionValue/Index",
    bg: "bg-red-100",
    iconColor: "text-red-600",
    iconPath: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z",
  },
];

const cardsVariant = [
  {
    title: "Hình ảnh biến thể",
    desc: "Quản lý hình ảnh sản phẩm",
    href: "/Admin/VariantImage/IndexVariantImage",
    bg: "bg-blue-100",
    iconColor: "text-blue-600",
    iconPath: "M4 4h16v12H4V4zm2 2v8h12V6H6zm2 2h8v4H8V8z",
  },
  {
    title: "Giá biến thể",
    desc: "Quản lý giá sản phẩm",
    href: "/Admin/VariantPrice/IndexVariantPrice",
    bg: "bg-green-100",
    iconColor: "text-green-600",
    iconPath:
      "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.91s4.18 1.39 4.18 3.91c-.01 1.83-1.38 2.83-3.12 3.16z",
  },
];

const cardsCustomers = [
  {
    title: "Khách hàng",
    desc: "Quản lý tài khoản khách hàng",
    href: "/Admin/Customers/Index",
    bg: "bg-purple-100",
    iconColor: "text-purple-600",
    iconPath: "M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-5 0-9 2.5-9 5v1h18v-1c0-2.5-4-5-9-5Z",
  },
  {
    title: "Tài khoản",
    desc: "Quản lý tài khoản người dùng",
    href: "/Admin/Accounts/Index",
    bg: "bg-blue-100",
    iconColor: "text-blue-600",
    iconPath: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
  },
  {
    title: "Tùy chọn biến thể",
    desc: "Quản lý tùy chọn biến thể",
    href: "/Admin/VariantOption/Index",
    bg: "bg-green-100",
    iconColor: "text-green-600",
    iconPath: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z",
  },
  {
    title: "Giỏ hàng",
    desc: "Quản lý giỏ hàng khách hàng",
    href: "/Admin/OptionValue/Index",
    bg: "bg-orange-100",
    iconColor: "text-orange-600",
    iconPath: "M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 .001 4.001A2 2 0 0 0 17 18ZM6 6h14l-1.5 8.5H8.3L7 4H3V2h4l.7 4Z",
  },
];

const cardsSystem = [
  {
    title: "Danh mục",
    desc: "Quản lý danh mục sản phẩm",
    href: "/Admin/Product/Index",
    bg: "bg-orange-100",
    iconColor: "text-orange-600",
    iconPath: "M3 5h8v6H3V5Zm10 0h8v6h-8V5ZM3 13h8v6H3v-6Zm10 0h8v6h-8v-6Z",
  },
  {
    title: "Nhà cung cấp",
    desc: "Quản lý nhà cung cấp",
    href: "/Admin/ProductVariant/Index",
    bg: "bg-purple-100",
    iconColor: "text-purple-600",
    iconPath: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  },
  {
    title: "Phương thức thanh toán",
    desc: "Quản lý phương thức thanh toán",
    href: "/Admin/OptionType/Index",
    bg: "bg-green-100",
    iconColor: "text-green-600",
    iconPath: "M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z",
  },
  {
    title: "Giao dịch VNPay",
    desc: "Xem các giao dịch thanh toán",
    href: "/Admin/VariantPrice/IndexVariantPrice",
    bg: "bg-blue-100",
    iconColor: "text-blue-600",
    iconPath: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
  },
];

// --- 2. KHAI BÁO CÁC COMPONENT CON ---

const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const FeatureCard = ({ item }) => {
  const [pressed, setPressed] = useState(false);
  return (
    <a
      href={item.href}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      className={`p-4 rounded-xl border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all cursor-pointer block ${
        pressed ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 ${item.bg} rounded-lg flex items-center justify-center`}>
          <svg className={`w-5 h-5 ${item.iconColor}`} viewBox="0 0 24 24" fill="currentColor">
            <path d={item.iconPath} />
          </svg>
        </div>
        <div>
          <h4 className="font-semibold text-gray-900">{item.title}</h4>
          <p className="text-sm text-gray-600">{item.desc}</p>
        </div>
      </div>
    </a>
  );
};

const Section = ({ title, items, twoCols = false }) => (
  <div className="p-5 border shadow-sm bg-white rounded-2xl border-slate-200">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-xl font-bold text-gray-900">{title}</h3>
    </div>
    <div className={`grid grid-cols-1 ${twoCols ? "md:grid-cols-2" : ""} gap-4`}>
      {items.map((item) => (
        <FeatureCard key={item.title} item={item} />
      ))}
    </div>
  </div>
);

// --- 3. COMPONENT CHÍNH ---

const VALID_TABS = new Set([
  "overview",
  "categories",
  "providers",
  "products",
  "inactive-products",
  "orders",
  "vouchers",
  "questions",
  "statistics",
  "customers",
  "roles",
  "settings",
  "accounts",
]);

export default function AdminDashboard() {
  const { auth } = useAuth();
  const [searchParams] = useSearchParams();
  const urlTab = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(() =>
    VALID_TABS.has(urlTab || "") ? urlTab : "overview"
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const tabFromUrl = VALID_TABS.has(urlTab || "") ? urlTab : "overview";
    setActiveTab((prev) => (prev === tabFromUrl ? prev : tabFromUrl));
  }, [urlTab]);

  const displayName =
    typeof auth?.user === "string" && auth.user.trim() !== ""
      ? auth.user
      : "Admin";

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="p-6 space-y-6">
            <section className="flex flex-col gap-4 p-5 border bg-white rounded-2xl border-slate-200 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Tổng quan quản trị</h2>
                <p className="mt-1 text-sm text-slate-500">Theo dõi nhanh các khu vực quản lý chính.</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("statistics")}
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white transition rounded-lg bg-slate-900 hover:bg-slate-800"
              >
                Xem thống kê
              </button>
            </section>

            <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
               <Section 
                 title="Quản lý sản phẩm" 
                 items={cardsProduct}
                 twoCols={true} 
               />
               <Section 
                 title="Quản lý hình ảnh & giá" 
                 items={cardsVariant}
                 twoCols={true} 
               />
               <Section 
                 title="Quản lý khách hàng" 
                 items={cardsCustomers} 
               />
               <Section 
                 title="Quản lý hệ thống" 
                 items={cardsSystem} 
               />
            </section>
          </div>
        );
      case "categories":
        return <CategoryPage />;

      case "providers":
        
        return <ProductManagement />;
      case "products":

        return <ProductPage />;
      case "inactive-products":

        return <InactiveProductsPage />;
      case "roles":

        return <RolesPage />;

      case "orders":

        return <OrderManagement />
      case "statistics":
        return <RevenueStatisticsPage />
      case "vouchers":
        return <VoucherCampaignPage />
      case "questions":
        return <ProductQuestionsPage />

      case "customers":
        
        return  <CustomerManagement/>
        
      case "accounts":

        return <AccountsPage />
        
      case "settings":
        return (
          <div className="p-6">
            <h2 className="mb-4 text-2xl font-bold">Cài đặt hệ thống</h2>
            <div className="p-10 text-center bg-white border border-dashed border-slate-300 rounded-xl text-slate-400">
              Chức năng đang phát triển...
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen font-sans bg-slate-50 text-slate-900">
      {/* 1. Gọi Component Sidebar */}
      {/* Sidebar này đã có Box width=280px ở bên trong, nó hoạt động như 1 cột trong Flexbox */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
        basePath="/admin-dashboard"
      />

      {/* 2. Main Content Area */}
      {/* ĐÃ SỬA: Xóa bỏ 'lg:ml-64' để tránh bị double margin */}
      <div className="flex flex-col flex-1 min-h-screen transition-all duration-300">
        
        {/* Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-6 bg-white border-b border-slate-200">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 rounded-lg lg:hidden text-slate-600 hover:bg-slate-100"
            >
              <MenuIcon />
            </button>
            <h1 className="text-lg font-bold capitalize text-slate-700">
              {activeTab === 'overview' ? 'Tổng quan' :
               activeTab === 'products' ? 'Quản lý Sản phẩm' :
               activeTab === 'inactive-products' ? 'San pham Inactive' :
               activeTab === 'vouchers' ? 'Voucher Campaign' :
               activeTab === 'questions' ? 'Hỏi đáp sản phẩm' :
               activeTab === 'customers' ? 'Quản lý Khách hàng' : activeTab}
            </h1>
          </div>
          <div className="flex items-center gap-4">
              <div className="hidden text-sm text-slate-500 md:block">Xin chào, {displayName}</div>
          </div>
        </header>

        {/* Nội dung chính */}
        <main className="flex-1 overflow-auto bg-slate-50">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}



