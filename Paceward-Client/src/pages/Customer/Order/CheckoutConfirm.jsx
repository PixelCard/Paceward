import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/home/header';
import Footer from '../../../components/home/Footer';
import useCart from '../../../hooks/useCart';
import { useAuth } from '../../../Context/AuthProvider';
import useRefreshToken from '../../../hooks/useRefreshToken';
import customerApi from '../../../api/Customer/customerApi';
import { voucherApi } from '../../../api/Promotion/vouchers';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

const IMAGE_PLACEHOLDER = 'https://via.placeholder.com/120x120?text=No+Image';

export default function CheckoutConfirm() {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const refresh = useRefreshToken();

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [orderNote, setOrderNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasCheckoutNavigation, setHasCheckoutNavigation] = useState(false);
  const [customerLoading, setCustomerLoading] = useState(false);
  const [customerError, setCustomerError] = useState('');
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState('');
  const [myVouchers, setMyVouchers] = useState([]);
  const [selectedVoucherId, setSelectedVoucherId] = useState('');
  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    addressLine2: ''
  });

  const {
    selectedItems,
    selectedCount,
    cartSummary,
    isLoading,
    error,
    checkoutOrder,
    isAuthenticated
  } = useCart();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(price) || 0);
  };

  const getUserIdFromToken = (token) => {
    try {
      const payloadPart = String(token || '').split('.')[1];
      if (!payloadPart) return 0;
      const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(normalized.length + ((4 - normalized.length % 4) % 4), '=');
      const payload = JSON.parse(atob(padded));
      const rawId =
        payload?.nameid ||
        payload?.sub ||
        payload?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
      const parsed = Number(rawId);
      return Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  };

  const getAccessToken = async () => {
    return auth?.accessToken || (await refresh())?.accessToken || '';
  };

  React.useEffect(() => {
    if (!isLoading && selectedCount === 0 && !isSubmitting && !hasCheckoutNavigation) {
      navigate('/cart', { replace: true });
    }
  }, [isLoading, selectedCount, isSubmitting, hasCheckoutNavigation, navigate]);

  React.useEffect(() => {
    let isMounted = true;

    const fetchCustomerInfo = async () => {
      if (!isAuthenticated) {
        setCustomerLoading(false);
        setCustomerError('');
        return;
      }

      setCustomerLoading(true);
      setCustomerError('');
      try {
        const accessToken = await getAccessToken();
        if (!accessToken) return;

        const accountId = Number(auth?.accountId);
        const userId =
          Number.isInteger(accountId) && accountId > 0
            ? accountId
            : getUserIdFromToken(accessToken);

        if (!Number.isInteger(userId) || userId <= 0) return;

        const res = await customerApi.getByUserId(userId, accessToken);
        const payload = res?.data;
        const data = Array.isArray(payload) ? payload[0] : payload;

        if (!isMounted) return;
        setCustomerForm({
          name: data?.name || '',
          phone: data?.sdt || '',
          email: auth?.user || '',
          address: data?.address || '',
          addressLine2: data?.addressLine2 || data?.AddressLine2 || ''
        });
      } catch {
        if (!isMounted) return;
        setCustomerError('Không thể tải thông tin giao hàng. Bạn có thể nhập tay bên dưới.');
      } finally {
        if (isMounted) setCustomerLoading(false);
      }
    };

    fetchCustomerInfo();
    return () => {
      isMounted = false;
    };
  }, [auth?.accountId, auth?.accessToken, auth?.user, isAuthenticated, refresh]);

  React.useEffect(() => {
    let isMounted = true;

    const fetchVoucherInfo = async () => {
      if (!isAuthenticated) {
        setVoucherLoading(false);
        setVoucherError('');
        setMyVouchers([]);
        return;
      }

      setVoucherLoading(true);
      setVoucherError('');
      try {
        const accessToken = await getAccessToken();
        if (!accessToken) return;
        const res = await voucherApi.getMyVouchers(accessToken);
        if (!isMounted) return;
        setMyVouchers(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (!isMounted) return;
        setVoucherError(err?.response?.data?.message || 'Không thể tải danh sách voucher.');
      } finally {
        if (isMounted) setVoucherLoading(false);
      }
    };

    fetchVoucherInfo();
    return () => {
      isMounted = false;
    };
  }, [auth?.accessToken, isAuthenticated, refresh]);

  const normalizedName = String(customerForm?.name || '').trim();
  const normalizedPhone = String(customerForm?.phone || '').trim();
  const normalizedEmail = String(customerForm?.email || '').trim();
  const normalizedAddress = String(customerForm?.address || '').trim();
  const normalizedAddressLine2 = String(customerForm?.addressLine2 || '').trim();
  const phoneDigitsOnly = normalizedPhone.replace(/\D/g, '');
  const isPhoneValid = phoneDigitsOnly.length >= 9;

  const looksLikePlaceholder = (value) => {
    const v = String(value || '').trim().toLowerCase();
    return v === 'dang cap nhat' || v === 'đang cập nhật';
  };

  const shippingValidationMessage = React.useMemo(() => {
    if (customerLoading) return '';

    const missing = [];
    if (!normalizedName || looksLikePlaceholder(normalizedName)) missing.push('họ và tên');
    if (!normalizedPhone || looksLikePlaceholder(normalizedPhone)) {
      missing.push('số điện thoại');
    } else if (!isPhoneValid) {
      missing.push('số điện thoại hợp lệ');
    }
    if (!normalizedAddress || looksLikePlaceholder(normalizedAddress)) missing.push('địa chỉ giao hàng');

    if (missing.length === 0) return '';
    return `Bạn cần cập nhật: ${missing.join(', ')} trước khi đặt hàng.`;
  }, [customerLoading, normalizedName, normalizedPhone, normalizedAddress, isPhoneValid]);

  const canSubmitOrder =
    selectedCount > 0 &&
    !isSubmitting &&
    !customerLoading &&
    !shippingValidationMessage;

  const orderSubtotal = Number(cartSummary?.subtotal || 0);
  const normalizedVouchers = Array.isArray(myVouchers) ? myVouchers : [];
  const usableVouchers = normalizedVouchers.filter((voucher) =>
    Number(voucher?.status) === 1 && Number(voucher?.minimumOrderAmount || 0) <= orderSubtotal
  );
  const selectedVoucher = usableVouchers.find((voucher) => String(voucher.customerVoucherId) === String(selectedVoucherId));
  const estimatedDiscount = selectedVoucher
    ? (
      Number(selectedVoucher.discountType) === 2
        ? Math.min(orderSubtotal, orderSubtotal * (Number(selectedVoucher.discountValue || 0) / 100))
        : Math.min(orderSubtotal, Number(selectedVoucher.discountValue || 0))
    )
    : 0;
  const estimatedGrandTotal = Math.max(0, orderSubtotal - estimatedDiscount + Number(cartSummary?.shippingFee || 0));

  const saveCustomerInfo = async () => {
    if (!isAuthenticated) return;

    const accessToken = await getAccessToken();
    if (!accessToken) throw new Error('Không thể xác thực người dùng.');

    await customerApi.updateMe(
      {
        name: normalizedName,
        sdt: normalizedPhone,
        address: normalizedAddress
      },
      accessToken
    );
  };

  const handleConfirm = async () => {
    if (!canSubmitOrder) return;

    setIsSubmitting(true);
    try {
      await saveCustomerInfo();

      const result = await checkoutOrder(
        paymentMethod,
        orderNote.trim(),
        selectedVoucher ? selectedVoucher.customerVoucherId : null,
        {
          name: normalizedName,
          phone: normalizedPhone,
          email: normalizedEmail,
          address: normalizedAddress,
          addressLine2: normalizedAddressLine2
        }
      );

      if (result?.success) {
        const checkoutData = result?.data || {};
        if (checkoutData?.requiresRedirect && checkoutData?.redirectUrl) {
          window.location.href = checkoutData.redirectUrl;
          return;
        }

        const orderId = checkoutData?.orderId;
        const successParams = new URLSearchParams({
          orderId: String(orderId || '')
        });
        if (!isAuthenticated) {
          successParams.set('phone', normalizedPhone);
        }

        setHasCheckoutNavigation(true);
        navigate(`/checkout/success?${successParams.toString()}`);
        return;
      }

      const reason = result?.message || 'Đặt đơn thất bại.';
      setHasCheckoutNavigation(true);
      navigate(`/checkout/failure?reason=${encodeURIComponent(reason)}`);
    } catch (err) {
      const reason = err?.response?.data?.message || err?.message || 'Không thể cập nhật thông tin giao hàng.';
      setHasCheckoutNavigation(true);
      navigate(`/checkout/failure?reason=${encodeURIComponent(reason)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <main className="flex items-center justify-center flex-1">
          <p className="font-medium text-slate-600">Đang tải thông tin thanh toán...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fc]">
      <main className="flex-1 w-full max-w-5xl px-6 py-12 mx-auto">
        <div className="flex items-center justify-center gap-4 mb-10 text-sm font-medium text-slate-400">
          <span className="cursor-pointer hover:text-slate-600" onClick={() => navigate('/home')}>Trang chủ</span>
          <span>→</span>
          <span className="cursor-pointer hover:text-slate-600" onClick={() => navigate('/cart')}>Giỏ hàng</span>
          <span>→</span>
          <span className="text-slate-900">Thanh toán</span>
          <span>→</span>
          <span>Hoàn tất</span>
        </div>

        {error && (
          <div className="p-4 mb-6 text-sm font-medium text-red-700 border border-red-200 rounded-lg bg-red-50">
            {error}
          </div>
        )}

        {!!customerError && (
          <div className="p-4 mb-6 text-sm font-medium border rounded-lg text-amber-800 border-amber-200 bg-amber-50">
            {customerError}
          </div>
        )}

        {!!shippingValidationMessage && (
          <div className="p-4 mb-6 text-sm font-medium border rounded-lg text-amber-800 border-amber-200 bg-amber-50">
            {shippingValidationMessage}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Card className="shadow-sm border-slate-200 rounded-xl">
              <CardHeader className="pb-4 border-b border-slate-100">
                <CardTitle className="text-lg font-semibold text-slate-800">Thông tin khách hàng</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {customerLoading ? (
                  <p className="text-sm text-slate-600">Đang tải thông tin khách hàng...</p>
                ) : (
                  <div className="space-y-4 text-sm">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-700">Họ và tên</label>
                      <input
                        value={customerForm.name}
                        onChange={(e) => setCustomerForm((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Nhập họ và tên"
                        className="w-full px-3 py-2 text-sm bg-white border rounded-lg outline-none border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-700">Số điện thoại</label>
                      <input
                        value={customerForm.phone}
                        onChange={(e) => setCustomerForm((prev) => ({ ...prev, phone: e.target.value }))}
                        placeholder="Nhập số điện thoại"
                        className="w-full px-3 py-2 text-sm bg-white border rounded-lg outline-none border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-700">Email</label>
                      <input
                        value={customerForm.email}
                        onChange={(e) => setCustomerForm((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="Nhập email (không bắt buộc)"
                        className="w-full px-3 py-2 text-sm bg-white border rounded-lg outline-none border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-700">Địa chỉ giao hàng</label>
                      <input
                        value={customerForm.address}
                        onChange={(e) => setCustomerForm((prev) => ({ ...prev, address: e.target.value }))}
                        placeholder="Nhập địa chỉ giao hàng"
                        className="w-full px-3 py-2 text-sm bg-white border rounded-lg outline-none border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-700">Địa chỉ giao hàng 2</label>
                      <input
                        value={customerForm.addressLine2}
                        onChange={(e) => setCustomerForm((prev) => ({ ...prev, addressLine2: e.target.value }))}
                        placeholder="Nhập địa chỉ bổ sung (không bắt buộc)"
                        className="w-full px-3 py-2 text-sm bg-white border rounded-lg outline-none border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200 rounded-xl">
              <CardHeader className="pb-4 border-b border-slate-100">
                <CardTitle className="text-lg font-semibold text-slate-800">Phương thức thanh toán</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <label className={`flex items-center justify-between p-4 cursor-pointer rounded-xl border transition-all duration-200 ${paymentMethod === 'COD' ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      className="w-5 h-5 text-blue-600 border-slate-300 focus:ring-blue-500"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                    />
                    <div>
                      <p className="font-semibold text-slate-900">Thanh toán khi nhận hàng (COD)</p>
                      <p className="text-sm text-slate-500">Thanh toán bằng tiền mặt khi shipper giao hàng</p>
                    </div>
                  </div>
                </label>

                <label className={`flex items-center justify-between p-4 cursor-pointer rounded-xl border transition-all duration-200 ${paymentMethod === 'VNPAY' ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      className="w-5 h-5 text-blue-600 border-slate-300 focus:ring-blue-500"
                      checked={paymentMethod === 'VNPAY'}
                      onChange={() => setPaymentMethod('VNPAY')}
                      disabled={!isAuthenticated}
                    />
                    <div>
                      <p className="font-semibold text-slate-900">Chuyển khoản VNPAY</p>
                      <p className="text-sm text-slate-500">
                        {isAuthenticated
                          ? 'Bạn sẽ được chuyển sang cổng thanh toán VNPAY'
                          : 'Vui lòng đăng nhập để sử dụng VNPAY'}
                      </p>
                    </div>
                  </div>
                  <img src="https://vnpay.vn/s1/vnpay/asset/images/logo-vnpay.svg" alt="VNPAY" className="h-6 opacity-80" />
                </label>

                <div className="pt-2">
                  <label className="block mb-2 text-sm font-medium text-slate-700">Ghi chú cho đơn hàng</label>
                  <textarea
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="Nhập thời gian giao hàng mong muốn hoặc lưu ý khác..."
                    className="w-full p-3 text-sm bg-white border rounded-lg min-h-24 border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-700">Voucher áp dụng</label>
                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => navigate('/my-promotions')}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Đến trang ưu đãi
                      </button>
                    )}
                  </div>
                  {!isAuthenticated ? (
                    <p className="text-sm text-slate-500">Đăng nhập để sử dụng voucher thành viên.</p>
                  ) : voucherLoading ? (
                    <p className="text-sm text-slate-500">Đang tải voucher...</p>
                  ) : (
                    <select
                      value={selectedVoucherId}
                      onChange={(e) => setSelectedVoucherId(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border rounded-lg outline-none border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">Không sử dụng voucher</option>
                      {usableVouchers.map((voucher) => (
                        <option key={voucher.customerVoucherId} value={voucher.customerVoucherId}>
                          {voucher.campaignName} - {voucher.code}
                        </option>
                      ))}
                    </select>
                  )}
                  {!!voucherError && (
                    <p className="mt-2 text-xs text-red-600">{voucherError}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card className="sticky border-transparent shadow-md top-24 bg-slate-100 rounded-2xl">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-slate-900">Chi tiết đơn hàng</CardTitle>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="pr-2 space-y-4 overflow-y-auto max-h-72 custom-scrollbar">
                  {(selectedItems || []).map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <img
                        src={item.imageUrl || IMAGE_PLACEHOLDER}
                        alt={item.name}
                        className="object-cover w-20 h-20 bg-white border rounded-lg border-slate-200"
                        onError={(e) => { e.currentTarget.src = IMAGE_PLACEHOLDER; }}
                      />
                      <div className="flex flex-col justify-center flex-1">
                        <p className="text-sm font-semibold leading-tight text-slate-900 line-clamp-2">{item.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{item.optionSummary}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-sm text-slate-500">Số lượng: {item.quantity}</span>
                          <span className="text-sm font-semibold text-slate-900">{formatPrice(item.unitPrice)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="bg-slate-200" />

                <div className="space-y-3 text-sm text-slate-600">
                  <div className="flex justify-between">
                    <span>Tạm tính</span>
                    <span className="font-medium text-slate-900">{formatPrice(cartSummary?.subtotal || 0)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Phí vận chuyển</span>
                    <span className="font-medium text-slate-900">{(cartSummary?.shippingFee || 0) === 0 ? 'Miễn phí' : formatPrice(cartSummary?.shippingFee || 0)}</span>
                  </div>

                  {estimatedDiscount > 0 && (
                    <div className="flex justify-between text-blue-600">
                      <span>Giảm giá</span>
                      <span className="font-medium">- {formatPrice(estimatedDiscount)}</span>
                    </div>
                  )}
                </div>

                <Separator className="bg-slate-200" />

                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold text-slate-900">Tổng cộng</span>
                  <span className="text-2xl font-bold text-slate-900">{formatPrice(estimatedGrandTotal)}</span>
                </div>

                <div className="flex items-start gap-2 pt-2">
                  <input type="checkbox" defaultChecked className="w-4 h-4 mt-0.5 text-blue-600 rounded border-slate-300 focus:ring-blue-500" />
                  <p className="text-xs leading-tight text-slate-500">
                    Tôi đồng ý với các <span className="text-blue-600 cursor-pointer hover:underline">Điều khoản & Quy định</span> của cửa hàng.
                  </p>
                </div>
              </CardContent>

              <CardFooter className="pt-2 pb-6">
                <Button
                  size="lg"
                  className="w-full text-base font-semibold text-white transition-all duration-200 ease-out bg-blue-600 rounded-xl hover:bg-blue-700 active:scale-[0.98]"
                  onClick={handleConfirm}
                  disabled={!canSubmitOrder}
                >
                  {isSubmitting ? 'Đang xử lý...' : `Thanh toán ${formatPrice(estimatedGrandTotal)}`}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
