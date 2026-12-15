import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "../../../components/home/header";
import { Button } from "@/components/ui/button";
import { customerCheckoutApi } from "../../../api/Order/customerCheckout";
import { useAuth } from "../../../Context/AuthProvider";

// Import icons
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';

const API_HOST = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const IMAGE_PLACEHOLDER = 'https://via.placeholder.com/120x120?text=No+Image';

const resolveImageUrl = (url) => {
  if (!url) return IMAGE_PLACEHOLDER;
  return String(url).startsWith('http')
    ? String(url)
    : `${API_HOST}/${String(url).replace(/^\/+/, '')}`;
};

export default function CheckoutSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { auth } = useAuth();

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [order, setOrder] = React.useState(null);

  const orderId = Number(searchParams.get("orderId"));
  const phone = searchParams.get("phone") || "";
  const detailTarget = auth?.accessToken
    ? "/order"
    : `/track-order?orderId=${encodeURIComponent(orderId || "")}&phone=${encodeURIComponent(phone)}`;

  const formatPrice = (price) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(price) || 0);

  React.useEffect(() => {
    const run = async () => {
      if (!Number.isInteger(orderId) || orderId <= 0) {
        setError("Mã đơn hàng không hợp lệ.");
        setLoading(false);
        return;
      }

      try {
        const accessToken = auth?.accessToken || "";
        const res = accessToken
          ? await customerCheckoutApi.getOrderDetails(orderId, accessToken)
          : await customerCheckoutApi.trackOrder(orderId, phone);
        setOrder(res.data);
      } catch (err) {
        setError(err?.response?.data?.message || "Không thể tải chi tiết đơn hàng.");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [auth?.accessToken, orderId, phone]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Header />
        <main className="flex items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-3 text-slate-500">
            <svg className="w-6 h-6 animate-spin text-emerald-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="font-medium">Đang tạo biên lai...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Header />
        <main className="flex items-center justify-center flex-1 px-6">
          <div className="w-full max-w-md p-8 text-center bg-white border border-red-200 shadow-sm rounded-2xl">
            <p className="mb-6 font-medium text-red-600">{error}</p>
            <Button onClick={() => navigate('/home')} className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] transition-transform">Về trang chủ</Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fc]">
      <Header />
      <main className="flex items-center justify-center flex-1 px-6 py-12 duration-500 animate-in fade-in slide-in-from-bottom-4">
        
        {/* KHỐI BIÊN LAI (DIGITAL RECEIPT) */}
        <div className="relative w-full max-w-lg overflow-hidden bg-white shadow-xl border-slate-200 rounded-2xl shadow-slate-200/50">
          
          {/* Vạch màu xanh ở trên cùng */}
          <div className="w-full h-2 bg-emerald-500"></div>

          {/* Phần Header Bill */}
          <div className="p-8 text-center">
            <CheckCircleOutlineIcon sx={{ fontSize: 64 }} className="mb-4 text-emerald-500" />
            <h1 className="text-2xl font-extrabold text-slate-900">Đặt hàng thành công!</h1>
            <p className="mt-2 text-sm font-medium text-slate-500">Cảm ơn bạn đã mua sắm tại Paceward.</p>
          </div>

          {/* Đường nét đứt và 2 lỗ khoét 2 bên (Hiệu ứng tờ vé) */}
          <div className="relative flex items-center justify-center">
            <div className="absolute left-[-12px] h-6 w-6 rounded-full bg-[#f8f9fc] border-r border-slate-200 shadow-inner"></div>
            <div className="w-full mx-6 border-t-2 border-dashed border-slate-200"></div>
            <div className="absolute right-[-12px] h-6 w-6 rounded-full bg-[#f8f9fc] border-l border-slate-200 shadow-inner"></div>
          </div>

          {/* Chi tiết đơn hàng */}
          <div className="p-8 space-y-6">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-500">Mã đơn hàng</span>
              <span className="font-bold text-slate-900">#{order?.orderID}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-500">Thời gian</span>
              <span className="font-semibold text-slate-900">
                {order?.orderTime ? new Date(order.orderTime).toLocaleString("vi-VN") : "-"}
              </span>
            </div>

            {/* Danh sách món hàng CÓ HÌNH ẢNH THUMBNAIL */}
            <div className="pt-6 pr-2 space-y-4 overflow-y-auto border-t border-slate-100 max-h-72 custom-scrollbar">
              {(order?.details || []).map((item, idx) => (
                <div key={`${item.productVariantID}-${idx}`} className="flex items-start gap-4 text-sm">
                  
                  {/* HÌNH ẢNH SẢN PHẨM */}
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.name}
                    className="object-cover border rounded-lg w-14 h-14 bg-gray-50 border-slate-200 shrink-0"
                    onError={(e) => { e.currentTarget.src = IMAGE_PLACEHOLDER; }}
                  />
                  
                  <div className="flex-1 pr-2">
                    <p className="font-bold leading-tight text-slate-800 line-clamp-2">{item.name}</p>
                    <p className="mt-1.5 text-xs font-medium text-slate-500">{item.optionSummary}</p>
                  </div>
                  
                  <div className="text-right whitespace-nowrap">
                    <p className="font-medium text-slate-500">x{item.quantity}</p>
                    <p className="mt-1 font-semibold text-slate-900">{formatPrice(item.unitPrice)}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Tổng tiền */}
            <div className="pt-6 space-y-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-slate-900">Tổng thanh toán</span>
                <span className="text-2xl font-black text-emerald-600">{formatPrice(order?.grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Nút thao tác */}
          <div className="px-8 pb-8 bg-white">
            <Button 
              size="lg"
              className="w-full gap-2 mb-3 text-base font-semibold text-white transition-all duration-200 ease-out bg-emerald-600 rounded-xl hover:bg-emerald-700 hover:shadow-md active:scale-[0.98]" 
              onClick={() => navigate(detailTarget)}
            >
              <ReceiptLongIcon fontSize="small" /> Xem tiến trình đơn hàng
            </Button>
            <Button 
              size="lg"
              variant="outline" 
              className="w-full font-semibold transition-all duration-200 ease-out border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 active:scale-[0.98]" 
              onClick={() => navigate("/home")}
            >
              Tiếp tục mua sắm
            </Button>
          </div>

        </div>
      </main>
    </div>
  );
}
