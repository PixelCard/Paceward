import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../../../components/home/header';
import useMyOrders from '../../../hooks/useMyOrders';
import { useAuth } from '../../../Context/AuthProvider';
import { useNavigate } from 'react-router-dom';
import useRefreshToken from '../../../hooks/useRefreshToken';
import { reviewApi } from '../../../api/Review/reviews';

const API_HOST = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const IMAGE_PLACEHOLDER = 'https://via.placeholder.com/120x120?text=No+Image';

const STATUS_CONFIG = {
  1: { label: 'Chờ xác nhận', color: 'bg-amber-100 text-amber-700' },
  2: { label: 'Đang đóng gói', color: 'bg-blue-100 text-blue-700' },
  3: { label: 'Đang giao', color: 'bg-purple-100 text-purple-700' },
  4: { label: 'Đã giao thành công', color: 'bg-green-100 text-green-700' },
  5: { label: 'Đã hủy', color: 'bg-red-100 text-red-700' },
  6: { label: 'Giao thất bại', color: 'bg-orange-100 text-orange-700' }
};

const ORDER_STATUS_FILTERS = [
  { key: 'all', label: 'Tất cả', statuses: [] },
  { key: 'pending', label: 'Chờ xác nhận', statuses: [1] },
  { key: 'processing', label: 'Đang xử lý', statuses: [2, 3] },
  { key: 'delivered', label: 'Đã giao', statuses: [4] },
  { key: 'failed', label: 'Giao thất bại', statuses: [6] },
  { key: 'cancelled', label: 'Đã hủy', statuses: [5] }
];

const RANK_LABEL = {
  0: 'Standard',
  1: 'Silver',
  2: 'Gold',
  3: 'Diamond'
};

const RANK_COLOR = {
  Standard: 'bg-slate-100 text-slate-700',
  Silver: 'bg-cyan-100 text-cyan-700',
  Gold: 'bg-amber-100 text-amber-700',
  Diamond: 'bg-fuchsia-100 text-fuchsia-700'
};

const CANCEL_REASONS = [
  { code: 'DELAY', label: 'Do chậm trễ' },
  { code: 'WRONG_ORDER', label: 'Do đặt nhầm hàng' },
  { code: 'DUPLICATE', label: 'Do đặt hàng trùng lắp' },
  { code: 'BOUGHT_OFFLINE', label: 'Do đã mua tại quầy' },
  { code: 'CHANGE_REQUEST', label: 'Thay đổi yêu cầu' },
  { code: 'YTC', label: 'YTC' }
];

const MOTION_DIV = motion.div;

const resolveImageUrl = (url) => {
  if (!url) return IMAGE_PLACEHOLDER;
  return String(url).startsWith('http')
    ? String(url)
    : `${API_HOST}/${String(url).replace(/^\/+/, '')}`;
};

const resolveRank = (rankValue) => {
  if (typeof rankValue === 'number') return RANK_LABEL[rankValue] || 'Standard';
  if (typeof rankValue === 'string' && rankValue.trim()) return rankValue;
  return 'Standard';
};

export default function MyOrders() {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const refresh = useRefreshToken();
  const {
    orders,
    selectedOrder,
    loyaltySummary,
    loading,
    loadingLoyalty,
    error,
    fetchMyOrders,
    fetchMyOrderDetails,
    cancelMyOrder,
    fetchMyLoyaltySummary,
    setSelectedOrder
  } = useMyOrders();
  const [cancelDialog, setCancelDialog] = React.useState({
    open: false,
    orderId: null,
    reasonCode: CANCEL_REASONS[0].code,
    customReason: ''
  });
  const [reviewStatusMap, setReviewStatusMap] = React.useState({});
  const [reviewDialog, setReviewDialog] = React.useState({
    open: false,
    orderId: null,
    productId: null,
    productVariantId: null,
    productName: '',
    rating: 5,
    comment: ''
  });
  const [activeStatusFilter, setActiveStatusFilter] = React.useState('all');

  const selectedFilter = ORDER_STATUS_FILTERS.find((item) => item.key === activeStatusFilter) || ORDER_STATUS_FILTERS[0];
  const buildOrderQuery = React.useCallback((page = 1) => {
    const baseQuery = { page, pageSize: 10 };
    if (selectedFilter.statuses.length === 1) {
      return { ...baseQuery, orderStatus: selectedFilter.statuses[0] };
    }
    return baseQuery;
  }, [selectedFilter.statuses]);

  const filteredOrders = React.useMemo(() => {
    if (selectedFilter.statuses.length <= 1) {
      return orders;
    }
    return orders.filter((order) => selectedFilter.statuses.includes(Number(order.orderStatus)));
  }, [orders, selectedFilter.statuses]);

  useEffect(() => {
    fetchMyOrders(buildOrderQuery(1));
    fetchMyLoyaltySummary();
  }, [buildOrderQuery, fetchMyLoyaltySummary, fetchMyOrders]);

  const formatDate = (value) => (value ? new Date(value).toLocaleString('vi-VN') : '-');
  const formatPrice = (value) => `${(Number(value) || 0).toLocaleString('vi-VN')}đ`;
  const memberPoint = Number(loyaltySummary?.memberPoint) || 0;
  const availablePoint = Number(loyaltySummary?.availablePoint) || 0;
  const rank = resolveRank(loyaltySummary?.rank);
  const nextRank = resolveRank(loyaltySummary?.nextRank);
  const pointsToNextRank = Math.max(0, Number(loyaltySummary?.pointsToNextRank) || 0);
  const progressPercent = Math.max(0, Math.min(100, Number(loyaltySummary?.progressPercent) || 0));
  const displayName = typeof auth?.user === 'string' && auth.user.trim() ? auth.user : 'bạn';
  const getAccessToken = async () => auth?.accessToken || (await refresh())?.accessToken || '';

  const openCancelDialog = (orderId) => {
    setCancelDialog({
      open: true,
      orderId,
      reasonCode: CANCEL_REASONS[0].code,
      customReason: ''
    });
  };

  const closeCancelDialog = () => {
    setCancelDialog({
      open: false,
      orderId: null,
      reasonCode: CANCEL_REASONS[0].code,
      customReason: ''
    });
  };

  const handleConfirmCancelOrder = async () => {
    if (!cancelDialog.orderId) return;
    const selectedReason = CANCEL_REASONS.find((x) => x.code === cancelDialog.reasonCode);
    const custom = String(cancelDialog.customReason || '').trim();
    const reason =
      cancelDialog.reasonCode === 'YTC'
        ? custom
        : (selectedReason?.label || 'Khach hang yeu cau huy don');

    if (!reason) {
      alert('Vui lòng nhập nội dung khách hủy.');
      return;
    }

    const res = await cancelMyOrder(cancelDialog.orderId, reason);
    if (res?.success) {
      await fetchMyOrders(buildOrderQuery(1));
      if (selectedOrder?.orderID === cancelDialog.orderId) {
        setSelectedOrder(null);
      }
      closeCancelDialog();
    }
  };

  const fetchReviewStatus = React.useCallback(async (orderId) => {
    try {
      const accessToken = await getAccessToken();
      const res = await reviewApi.getMyOrderReviewStatus(orderId, accessToken);
      const reviewedVariantIds = Array.isArray(res?.data?.reviewedVariantIds) ? res.data.reviewedVariantIds : [];
      setReviewStatusMap((prev) => ({ ...prev, [orderId]: reviewedVariantIds }));
    } catch {
      setReviewStatusMap((prev) => ({ ...prev, [orderId]: [] }));
    }
  }, [auth?.accessToken, refresh]);

  const openReviewDialog = (orderId, item) => {
    setReviewDialog({
      open: true,
      orderId,
      productId: item.productID,
      productVariantId: item.productVariantID,
      productName: item.name || 'Sản phẩm',
      rating: 5,
      comment: ''
    });
  };

  const closeReviewDialog = () => {
    setReviewDialog({
      open: false,
      orderId: null,
      productId: null,
      productVariantId: null,
      productName: '',
      rating: 5,
      comment: ''
    });
  };

  const submitReview = async () => {
    try {
      const accessToken = await getAccessToken();
      await reviewApi.create({
        orderId: reviewDialog.orderId,
        productId: reviewDialog.productId,
        productVariantId: reviewDialog.productVariantId,
        rating: reviewDialog.rating,
        comment: reviewDialog.comment
      }, accessToken);
      await fetchMyLoyaltySummary();
      if (reviewDialog.orderId) {
        await fetchReviewStatus(reviewDialog.orderId);
      }
      closeReviewDialog();
    } catch (err) {
      alert(err?.response?.data?.message || 'Không thể gửi đánh giá.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="w-full max-w-6xl px-6 py-10 mx-auto">
        <h1 className="mb-8 text-3xl font-extrabold text-slate-800">Đơn hàng của tôi</h1>
        <p className="mb-4 text-sm text-slate-500">Xin chào {displayName}</p>

        {loadingLoyalty ? (
          <div className="p-6 mb-6 bg-white border shadow-sm rounded-3xl border-slate-100 animate-pulse">
            <div className="w-40 h-5 mb-3 rounded bg-slate-200" />
            <div className="w-56 h-8 mb-3 rounded bg-slate-200" />
            <div className="w-full h-2 rounded bg-slate-200" />
          </div>
        ) : loyaltySummary ? (
          <div className="p-6 mb-6 bg-white border shadow-sm rounded-3xl border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-bold text-slate-800">Member Point</h2>
              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${RANK_COLOR[rank] || RANK_COLOR.Standard}`}>
                Rank: {rank}
              </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/my-promotions')}
                className="px-4 py-2 text-xs font-semibold text-blue-600 border border-blue-200 rounded-full bg-blue-50 hover:bg-blue-100"
              >
                Ưu đãi của tôi
              </button>
            </div>
            <p className="mb-3 text-3xl font-black text-slate-900">{memberPoint.toLocaleString('vi-VN')} điểm</p>
            <p className="mb-4 text-sm font-semibold text-blue-600">Điểm khả dụng: {availablePoint.toLocaleString('vi-VN')}</p>
            <div className="w-full h-2 mb-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="text-sm text-slate-600">
              {nextRank && pointsToNextRank > 0
                ? `Còn ${pointsToNextRank.toLocaleString('vi-VN')} điểm để lên ${nextRank}.`
                : 'Bạn đã ở hạng cao nhất.'}
            </p>
          </div>
        ) : null}

        {error && (
          <div className="p-4 mb-4 text-red-700 border border-red-200 rounded-xl bg-red-50">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2 p-2 mb-5 bg-white border shadow-sm rounded-2xl border-slate-100">
          {ORDER_STATUS_FILTERS.map((filter) => {
            const active = filter.key === activeStatusFilter;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => {
                  setSelectedOrder(null);
                  setActiveStatusFilter(filter.key);
                }}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className={`relative overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-xl transition-opacity duration-300 ${loading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center">
              <span className="px-4 py-2 font-bold text-purple-600 rounded-full shadow-md bg-white/80 backdrop-blur-sm animate-pulse">
                Đang tải đơn hàng...
              </span>
            </div>
          )}

          <table className="w-full text-left">
            <thead className="text-xs font-bold uppercase bg-slate-50 text-slate-500">
              <tr>
                <th className="p-6">Mã đơn hàng</th>
                <th className="p-6">Ngày đặt</th>
                <th className="p-6">Tổng tiền</th>
                <th className="p-6">Trạng thái</th>
                <th className="p-6 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders && filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.orderID} className="transition-colors hover:bg-slate-50/50">
                    <td className="p-6 font-semibold text-slate-700">#{order.orderID}</td>
                    <td className="p-6 text-slate-600">{formatDate(order.orderTime)}</td>
                    <td className="p-6 font-semibold text-slate-700">{formatPrice(order.grandTotal)}</td>
                    <td className="p-6">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${STATUS_CONFIG[order.orderStatus]?.color || 'bg-slate-100 text-slate-600'}`}>
                        {STATUS_CONFIG[order.orderStatus]?.label || `Trạng thái ${order.orderStatus}`}
                      </span>
                    </td>
                    <td className="p-6 text-center">
                      <button
                        onClick={async () => {
                          const detail = await fetchMyOrderDetails(order.orderID);
                          if (detail?.orderID) {
                            await fetchReviewStatus(detail.orderID);
                          }
                        }}
                        className="font-bold text-purple-600 hover:underline"
                      >
                        Xem chi tiết
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-20 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <p className="text-lg font-medium">Không có đơn hàng trong trạng thái này</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <MOTION_DIV
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-[2.5rem] bg-white p-10 shadow-2xl"
            >
              <button
                onClick={() => setSelectedOrder(null)}
                className="absolute text-2xl right-8 top-8 text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
              <h2 className="mb-2 text-2xl font-bold text-slate-800">Chi tiết đơn hàng</h2>
              <p className="mb-8 text-sm font-semibold tracking-widest uppercase text-slate-400">
                Đơn hàng #{selectedOrder.orderID}
              </p>

              <div className="mb-6 space-y-4">
                {(selectedOrder.details || []).map((item, idx) => (
                  <div key={`${item.productVariantID}-${idx}`} className="flex items-center gap-4 p-4 border rounded-3xl border-slate-100 bg-slate-50">
                    <img
                      src={resolveImageUrl(item.imageUrl)}
                      alt={item.name || 'Sản phẩm'}
                      className="object-cover bg-white shadow-sm h-14 w-14 rounded-2xl"
                      onError={(e) => { e.currentTarget.src = IMAGE_PLACEHOLDER; }}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-700">{item.name}</p>
                      <p className="text-xs font-medium text-slate-400">{item.optionSummary} | Số lượng: {item.quantity}</p>
                      {selectedOrder.orderStatus === 4 && item.productID > 0 && (
                        <div className="mt-2">
                          {(reviewStatusMap[selectedOrder.orderID] || []).includes(item.productVariantID) ? (
                            <span className="text-xs font-semibold text-green-600">Đã đánh giá</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openReviewDialog(selectedOrder.orderID, item)}
                              className="text-xs font-semibold text-blue-600 hover:underline"
                            >
                              Đánh giá để nhận thêm 20 điểm
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <p className="font-bold text-slate-800">{formatPrice((Number(item.unitPrice) || 0) * (Number(item.quantity) || 0))}</p>
                  </div>
                ))}
              </div>

              <div className="p-4 border rounded-2xl border-slate-100 bg-slate-50">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>Tổng tiền</span>
                  <span className="text-base font-extrabold text-slate-800">{formatPrice(selectedOrder.grandTotal)}</span>
                </div>
              </div>

              {selectedOrder.orderStatus === 1 && (
                <button
                  onClick={() => openCancelDialog(selectedOrder.orderID)}
                  className="w-full py-3 mt-4 font-bold text-red-600 border border-red-200 rounded-2xl bg-red-50 hover:bg-red-100"
                >
                  Hủy đơn hàng này
                </button>
              )}
            </MOTION_DIV>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cancelDialog.open && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <MOTION_DIV
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="w-full max-w-lg p-6 bg-white shadow-2xl rounded-3xl"
            >
              <h3 className="text-xl font-bold text-slate-800">Chọn lý do hủy đơn</h3>
              <p className="mt-1 text-sm text-slate-500">Đơn #{cancelDialog.orderId}</p>

              <div className="mt-5 space-y-2">
                {CANCEL_REASONS.map((reason) => (
                  <label
                    key={reason.code}
                    className="flex items-center gap-3 p-3 border rounded-xl border-slate-200 hover:bg-slate-50"
                  >
                    <input
                      type="radio"
                      name="cancelReason"
                      checked={cancelDialog.reasonCode === reason.code}
                      onChange={() => setCancelDialog((prev) => ({ ...prev, reasonCode: reason.code }))}
                    />
                    <span className="text-sm font-medium text-slate-700">{reason.label}</span>
                  </label>
                ))}
              </div>

              {cancelDialog.reasonCode === 'YTC' && (
                <div className="mt-4">
                  <label className="block mb-2 text-sm font-medium text-slate-700">
                    Nội dung khách hủy
                  </label>
                  <textarea
                    value={cancelDialog.customReason}
                    onChange={(e) => setCancelDialog((prev) => ({ ...prev, customReason: e.target.value }))}
                    placeholder="Nhập nội dung khách hủy..."
                    className="w-full p-3 text-sm border rounded-xl border-slate-300 min-h-24 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={closeCancelDialog}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Quay lại
                </button>
                <button
                  onClick={handleConfirmCancelOrder}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700"
                >
                  Xác nhận hủy
                </button>
              </div>
            </MOTION_DIV>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reviewDialog.open && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <MOTION_DIV
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="w-full max-w-lg p-6 bg-white shadow-2xl rounded-3xl"
            >
              <h3 className="text-xl font-bold text-slate-800">Đánh giá sản phẩm</h3>
              <p className="mt-1 text-sm text-slate-500">{reviewDialog.productName}</p>
              <p className="mt-2 text-xs font-semibold text-blue-600">Hoàn thành đánh giá hợp lệ để nhận thêm 20 điểm khả dụng.</p>

              <div className="mt-5">
                <label className="block mb-2 text-sm font-medium text-slate-700">Số sao</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewDialog((prev) => ({ ...prev, rating: star }))}
                      className={`px-3 py-2 rounded-xl border text-sm font-semibold ${reviewDialog.rating === star ? 'bg-amber-100 border-amber-300 text-amber-700' : 'bg-white border-slate-200 text-slate-600'}`}
                    >
                      {star} sao
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label className="block mb-2 text-sm font-medium text-slate-700">Nội dung đánh giá</label>
                <textarea
                  value={reviewDialog.comment}
                  onChange={(e) => setReviewDialog((prev) => ({ ...prev, comment: e.target.value }))}
                  placeholder="Chia sẻ trải nghiệm của bạn..."
                  className="w-full p-3 text-sm border rounded-xl border-slate-300 min-h-28 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={closeReviewDialog}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  onClick={submitReview}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
                >
                  Gửi đánh giá
                </button>
              </div>
            </MOTION_DIV>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

