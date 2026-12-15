import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../../../components/home/header';
import Footer from '../../../components/home/Footer';
import { trackOrderPublic, trackOrdersByPhonePublic } from '../../../api/Auth/orders';

const API_HOST = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const STATUS_LABEL = {
  1: 'Chờ xác nhận',
  2: 'Đang đóng gói',
  3: 'Đang giao',
  4: 'Đã giao thành công',
  5: 'Đã hủy',
  6: 'Giao thất bại'
};

const PAYMENT_LABEL = {
  1: 'Chưa thanh toán',
  2: 'Đã thanh toán'
};

const STATUS_CLASS = {
  1: 'text-amber-700 bg-amber-50',
  2: 'text-indigo-700 bg-indigo-50',
  3: 'text-blue-700 bg-blue-50',
  4: 'text-emerald-700 bg-emerald-50',
  5: 'text-red-700 bg-red-50',
  6: 'text-orange-700 bg-orange-50'
};

const getImageUrl = (value) => {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `${API_HOST}${value.startsWith('/') ? value : `/${value}`}`;
};

const formatPrice = (value) => `${Number(value || 0).toLocaleString('vi-VN')}đ`;
const formatDate = (value) => (value ? new Date(value).toLocaleString('vi-VN') : '-');

function StatusBadges({ order }) {
  return (
    <div className="flex flex-wrap items-center gap-2 md:justify-end">
      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${STATUS_CLASS[order.orderStatus] || 'text-slate-700 bg-slate-100'}`}>
        {STATUS_LABEL[order.orderStatus] || `Trạng thái ${order.orderStatus}`}
      </span>
      <span className="px-3 py-1 text-xs font-semibold rounded-full text-emerald-700 bg-emerald-50">
        {PAYMENT_LABEL[order.paymentStatus] || `Thanh toán ${order.paymentStatus}`}
      </span>
    </div>
  );
}

function OrderDetailsPanel({ order }) {
  if (!order) return null;

  return (
    <div className="p-5 border-t bg-slate-50/80 border-slate-100">
      <div className="grid gap-4 md:grid-cols-4">
        <div className="p-4 bg-white border rounded-2xl border-slate-100">
          <p className="text-sm text-slate-500">Tạm tính</p>
          <p className="mt-2 text-lg font-bold text-slate-900">{formatPrice(order.subtotal)}</p>
        </div>
        <div className="p-4 bg-white border rounded-2xl border-slate-100">
          <p className="text-sm text-slate-500">Giảm giá</p>
          <p className="mt-2 text-lg font-bold text-slate-900">{formatPrice(order.discountTotal)}</p>
        </div>
        <div className="p-4 bg-white border rounded-2xl border-slate-100">
          <p className="text-sm text-slate-500">Phí ship</p>
          <p className="mt-2 text-lg font-bold text-slate-900">{formatPrice(order.shippingFee)}</p>
        </div>
        <div className="p-4 border rounded-2xl bg-blue-50 border-blue-100">
          <p className="text-sm text-blue-600">Tổng thanh toán</p>
          <p className="mt-2 text-lg font-bold text-blue-700">{formatPrice(order.grandTotal)}</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <h3 className="text-lg font-bold text-slate-800">Sản phẩm trong đơn</h3>
        {(order.details || []).length === 0 && (
          <div className="p-4 text-sm bg-white border text-slate-500 rounded-2xl border-slate-100">
            Đơn hàng chưa có chi tiết sản phẩm.
          </div>
        )}
        {(order.details || []).map((item, index) => {
          const imageUrl = getImageUrl(item.imageUrl);
          return (
            <div
              key={`${item.productVariantID}-${item.optionalValueID}-${index}`}
              className="flex flex-col gap-4 p-4 bg-white border rounded-2xl border-slate-100 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-20 h-20 overflow-hidden bg-white border rounded-2xl border-slate-100">
                  {imageUrl ? (
                    <img src={imageUrl} alt={item.name || 'Sản phẩm'} className="object-cover w-full h-full" />
                  ) : (
                    <span className="text-xs text-slate-400">No image</span>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{item.name || `Sản phẩm #${item.productID}`}</p>
                  <p className="mt-1 text-sm text-slate-500">{item.optionSummary || 'Mặc định'}</p>
                  <p className="mt-1 text-sm text-slate-500">SKU: {item.sku || 'N/A'} | SL: {item.quantity}</p>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-sm text-slate-500">Đơn giá: {formatPrice(item.unitPrice)}</p>
                <p className="mt-1 font-bold text-slate-900">
                  {formatPrice((Number(item.unitPrice) || 0) * (Number(item.quantity) || 0))}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ orderId: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderList, setOrderList] = useState([]);
  const [order, setOrder] = useState(null);

  const lookupOrder = async (nextForm) => {
    setLoading(true);
    setError('');
    setOrderList([]);
    setOrder(null);

    try {
      const orderId = Number(String(nextForm.orderId || '').replace('#', '').trim() || 0);
      const phone = String(nextForm.phone || '').trim();

      if (orderId <= 0 && phone) {
        const res = await trackOrdersByPhonePublic(phone);
        const rows = Array.isArray(res?.data) ? res.data : [];
        setOrderList(rows);
        setOrder(rows[0] || null);
        return;
      }

      const res = await trackOrderPublic(orderId, phone);
      setOrder(res?.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tra cứu đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const queryForm = {
      orderId: searchParams.get('orderId') || '',
      phone: searchParams.get('phone') || ''
    };

    if (!queryForm.orderId && !queryForm.phone) return;

    setForm(queryForm);
    lookupOrder(queryForm);
  }, [searchParams]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await lookupOrder(form);
  };

  const showSingleDetail = order && orderList.length === 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="w-full max-w-5xl px-6 py-10 mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">Tra cứu đơn hàng</h1>
          <p className="mt-2 text-sm text-slate-500">
            Nhập mã đơn và số điện thoại để xem một đơn, hoặc chỉ nhập số điện thoại để xem tất cả đơn của số đó.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 p-6 bg-white border shadow-sm rounded-3xl border-slate-100 md:grid-cols-3">
          <input
            value={form.orderId}
            onChange={(event) => setForm((prev) => ({ ...prev, orderId: event.target.value }))}
            placeholder="Mã đơn hàng, ví dụ #4005"
            className="px-4 py-3 border rounded-2xl border-slate-200 focus:border-blue-500 focus:outline-none"
          />
          <input
            value={form.phone}
            onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
            placeholder="Số điện thoại đặt hàng"
            className="px-4 py-3 border rounded-2xl border-slate-200 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-3 font-semibold text-white bg-blue-600 rounded-2xl hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Đang tra cứu...' : 'Tra cứu'}
          </button>
        </form>

        {error && (
          <div className="p-4 text-red-700 border border-red-200 rounded-2xl bg-red-50">{error}</div>
        )}

        {orderList.length > 0 && (
          <section className="overflow-hidden bg-white border shadow-sm rounded-3xl border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-3 p-6 border-b border-slate-100">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-400">Danh sách đơn hàng</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800">Tìm thấy {orderList.length} đơn</h2>
              </div>
              <p className="text-sm text-slate-500">Bấm vào từng đơn để mở chi tiết ngay bên dưới.</p>
            </div>

            <div className="divide-y divide-slate-100">
              {orderList.map((item) => {
                const active = order?.orderID === item.orderID;
                return (
                  <div key={item.orderID} className={active ? 'bg-blue-50/40' : 'bg-white'}>
                    <button
                      type="button"
                      onClick={() => setOrder(active ? null : item)}
                      className={`grid w-full gap-4 p-5 text-left transition md:grid-cols-[1fr_1fr_1fr_auto] md:items-center ${
                        active ? 'ring-1 ring-inset ring-blue-200' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-slate-400">Mã đơn</p>
                        <p className="mt-1 text-lg font-bold text-slate-900">#{item.orderID}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-slate-400">Ngày đặt</p>
                        <p className="mt-1 text-sm font-medium text-slate-700">{formatDate(item.orderTime)}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-slate-400">Tổng tiền</p>
                        <p className="mt-1 text-sm font-bold text-slate-900">{formatPrice(item.grandTotal)}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 md:justify-end">
                        <StatusBadges order={item} />
                        <span className="px-3 py-1 text-xs font-bold text-blue-700 bg-blue-100 rounded-full">
                          {active ? 'Thu gọn' : 'Xem chi tiết'}
                        </span>
                      </div>
                    </button>
                    {active && <OrderDetailsPanel order={item} />}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {showSingleDetail && (
          <section className="overflow-hidden bg-white border shadow-sm rounded-3xl border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-3 p-6 border-b border-slate-100">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-400">Chi tiết đơn hàng</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800">Đơn hàng #{order.orderID}</h2>
                <p className="mt-1 text-sm text-slate-500">{formatDate(order.orderTime)}</p>
              </div>
              <StatusBadges order={order} />
            </div>
            <OrderDetailsPanel order={order} />
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
