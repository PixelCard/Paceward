import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "../../../components/home/header";
import { Button } from "@/components/ui/button";

// Import Icon
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ReplayIcon from '@mui/icons-material/Replay';
import HomeIcon from '@mui/icons-material/Home';

export default function CheckoutFailure() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reason = searchParams.get("reason") || "Thanh toán thất bại. Đã có lỗi xảy ra trong quá trình xử lý.";

  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fc]">
      <Header />
      <main className="flex items-center justify-center flex-1 px-6 py-12 duration-300 animate-in fade-in zoom-in-95">
        <div className="w-full max-w-md p-8 text-center bg-white border shadow-sm border-slate-200 rounded-2xl">
          
          {/* Icon Cảnh báo */}
          <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 rounded-full bg-red-50">
            <ErrorOutlineIcon sx={{ fontSize: 40 }} className="text-red-500" />
          </div>
          
          <h1 className="mb-3 text-2xl font-bold text-slate-900">Đặt hàng không thành công</h1>
          
          <p className="mb-8 text-sm font-medium leading-relaxed text-slate-500">
            {reason}
          </p>

          <div className="space-y-3">
            <Button 
              size="lg"
              className="w-full gap-2 font-semibold text-white transition-all duration-200 ease-out bg-blue-600 rounded-xl hover:bg-blue-700 hover:shadow-md active:scale-[0.98]" 
              onClick={() => navigate("/cart")}
            >
              <ReplayIcon fontSize="small" /> Quay lại giỏ hàng thử lại
            </Button>
            <Button 
              size="lg"
              variant="outline" 
              className="w-full gap-2 font-semibold transition-all duration-200 ease-out border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 active:scale-[0.98]" 
              onClick={() => navigate("/home")}
            >
              <HomeIcon fontSize="small" /> Về trang chủ
            </Button>
          </div>

        </div>
      </main>
    </div>
  );
}
