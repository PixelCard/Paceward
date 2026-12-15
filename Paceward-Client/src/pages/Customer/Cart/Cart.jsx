import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import StorefrontIcon from '@mui/icons-material/Storefront';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/home/header';
import usecart from '../../../hooks/useCart';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

const IMAGE_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'>" +
      "<rect width='300' height='300' fill='#F3F4F6'/>" +
      "<rect x='95' y='95' width='110' height='110' rx='12' fill='#E5E7EB'/>" +
      "<text x='150' y='225' text-anchor='middle' font-family='Arial, sans-serif' font-size='18' fill='#9CA3AF'>No Image</text>" +
    "</svg>"
  );

export default function Cart() {
  const navigate = useNavigate();

  const {
    cartItems,
    cartSummary,
    isLoading,
    error,
    updateQuantity,
    toggleSelect,
    removeItem
  } = usecart();

  const MOTION_DIV = motion.div;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const safeCartItems = Array.isArray(cartItems) ? cartItems : [];
  const totalSelectedItems = safeCartItems.filter((item) => item.isSelected).length;
  const isAllSelected = safeCartItems.length > 0 && safeCartItems.every((item) => item.isSelected);

  const handleToggleSelectAll = () => {
    const targetState = !isAllSelected;
    safeCartItems.forEach((item) => {
      if (item.isSelected !== targetState) toggleSelect(item.id);
    });
  };

  const handleCheckout = () => {
    if (totalSelectedItems === 0) {
      alert('Vui lòng chọn ít nhất 1 sản phẩm để thanh toán.');
      return;
    }
    navigate('/checkout/confirm');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center flex-1 text-gray-500 duration-300 ease-out animate-in fade-in">
          <div className="flex items-center gap-3 text-lg font-medium">
            <svg className="w-5 h-5 text-blue-600 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Đang tải giỏ hàng...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center flex-1 duration-300 ease-out animate-in fade-in">
          <p className="mb-4 text-base font-medium text-red-600">{error}</p>
          <Button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-700 transition-all duration-200 ease-out active:scale-[0.98]">
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  if (safeCartItems.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center flex-1 px-6 duration-300 ease-out animate-in fade-in">
          <Card className="w-full max-w-md p-8 text-center border-gray-200 shadow-sm">
            <img src="https://cdn-icons-png.flaticon.com/512/11329/11329060.png" alt="Empty Cart" className="w-24 h-24 mx-auto mb-6 opacity-40" />
            <h2 className="mb-2 text-xl font-semibold text-gray-900">Giỏ hàng trống</h2>
            <p className="mb-8 text-sm text-gray-500">Bạn chưa có sản phẩm nào trong giỏ hàng. Hãy quay về trang chủ để tiếp tục mua sắm.</p>
            <Button
              onClick={() => navigate('/home')}
              className="w-full bg-blue-600 hover:bg-blue-700 transition-all duration-200 ease-out active:scale-[0.98]"
            >
              Quay về Trang chủ
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header />

      <main className="flex-1 px-6 py-12 duration-300 ease-out animate-in fade-in">
        <div className="w-full max-w-6xl mx-auto">
          <h1 className="flex items-center gap-3 mb-8 text-2xl font-bold text-gray-900">
            <StorefrontIcon className="text-blue-600" />
            Giỏ hàng
          </h1>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between p-6 bg-white border border-gray-200 shadow-sm rounded-xl">
                <label className="flex items-center gap-3 cursor-pointer">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={handleToggleSelectAll}
                    className="w-5 h-5 border-gray-300 rounded data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 transition-colors duration-200"
                  />
                  <span className="text-sm font-medium text-gray-700">Chọn tất cả ({safeCartItems.length} sản phẩm)</span>
                </label>
              </div>

              <AnimatePresence>
                {safeCartItems.map((item) => (
                  <MOTION_DIV
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2, ease: 'easeOut' } }}
                    className={`bg-white p-6 rounded-xl shadow-sm border transition-all duration-200 ease-out hover:shadow-md ${item.isSelected ? 'border-blue-400 ring-1 ring-blue-100' : 'border-gray-200'}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="pt-1">
                        <Checkbox
                          checked={item.isSelected}
                          onCheckedChange={() => toggleSelect(item.id)}
                          className="w-5 h-5 border-gray-300 rounded data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 transition-colors duration-200"
                        />
                      </div>

                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        onError={(e) => { e.currentTarget.src = IMAGE_FALLBACK; }}
                        className="object-cover w-20 h-20 border border-gray-200 rounded-lg bg-gray-50 transition-transform duration-200 ease-out hover:scale-[1.02]"
                      />

                      <div className="flex flex-col justify-between flex-1 sm:flex-row">
                        <div className="space-y-1">
                          <h3 className="text-base font-semibold text-gray-900 line-clamp-2">{item.name}</h3>
                          <p className="text-sm text-gray-500">{item.optionSummary}</p>
                          {Number(item.availableStock) > 0 && (
                            <p className="text-xs font-medium text-gray-400">Kho: {item.availableStock}</p>
                          )}
                          <p className="mt-2 text-sm font-semibold text-gray-900">{formatPrice(item.unitPrice)}</p>
                        </div>

                        <div className="flex flex-col items-start justify-between mt-4 sm:items-end sm:mt-0">
                          <div className="flex items-center overflow-hidden transition-colors duration-200 border border-gray-200 rounded-lg h-9">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              className="h-full px-2 text-gray-500 transition-colors duration-200 ease-out hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed active:bg-gray-200"
                            >
                              <RemoveIcon fontSize="small" />
                            </button>

                            <input
                              type="number"
                              value={item.quantity}
                              readOnly
                              className="w-10 h-full p-0 text-sm font-medium text-center border-gray-200 border-x focus:ring-0"
                            />

                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={Number(item.availableStock) > 0 && item.quantity >= Number(item.availableStock)}
                              className="h-full px-2 text-gray-500 transition-colors duration-200 ease-out hover:bg-gray-100 active:bg-gray-200"
                            >
                              <AddIcon fontSize="small" />
                            </button>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                            className="mt-2 text-gray-500 transition-all duration-200 ease-out hover:text-red-600 hover:bg-red-50 -mr-3 active:scale-[0.98]"
                          >
                            <DeleteOutlineIcon fontSize="small" className="mr-1" /> Xóa
                          </Button>
                        </div>
                      </div>
                    </div>
                  </MOTION_DIV>
                ))}
              </AnimatePresence>
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky transition-all duration-200 ease-out border-gray-200 shadow-sm top-24 rounded-xl">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-gray-900">Tóm tắt đơn hàng</CardTitle>
                </CardHeader>

                <Separator />

                <CardContent className="pt-6 space-y-4 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Tạm tính ({totalSelectedItems} sản phẩm)</span>
                    <span className="font-medium text-gray-900">{formatPrice(cartSummary?.subtotal || 0)}</span>
                  </div>

                  {(cartSummary?.discountTotal > 0) && (
                    <div className="flex justify-between text-green-600">
                      <span>Giảm giá</span>
                      <span className="font-medium">- {formatPrice(cartSummary.discountTotal)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600">
                    <span>Phí giao hàng</span>
                    <span className="font-medium">{cartSummary?.shippingFee === 0 ? 'Miễn phí' : formatPrice(cartSummary?.shippingFee || 0)}</span>
                  </div>

                  <Separator className="my-4" />

                  <div className="flex items-end justify-between">
                    <span className="text-base font-semibold text-gray-900">Tổng cộng</span>
                    <div className="text-right">
                      <span className="block text-2xl font-bold text-gray-900">{formatPrice(cartSummary?.grandTotal || 0)}</span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter>
                  <Button
                    onClick={handleCheckout}
                    disabled={totalSelectedItems === 0}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11 rounded-lg transition-all duration-200 ease-out active:scale-[0.98]"
                  >
                    Tiến hành thanh toán
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
