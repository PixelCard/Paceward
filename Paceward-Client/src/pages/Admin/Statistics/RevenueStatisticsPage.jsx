import React, { useEffect, useMemo, useState } from 'react';
import useRevenueStatistics from '../../../hooks/useRevenueStatistics';
import {
  pickPreferredRevenueDate,
  pickSelectedRevenuePoint,
} from '../../../hooks/useRevenueStatistics.helpers';
import useOrders from '../../../hooks/useOrders';

const API_HOST = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const IMAGE_PLACEHOLDER = 'https://via.placeholder.com/96x96?text=No+Image';

const PAYMENT_STATUS_LABEL = {
  1: 'Chưa thanh toán',
  2: 'Đã thanh toán',
};

const formatCurrency = (value) =>
  `${Number(value || 0).toLocaleString('vi-VN')}d`;

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('vi-VN');
};

const formatDateTime = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('vi-VN');
};

const formatTime = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleTimeString('vi-VN');
};

const resolveImageUrl = (url) => {
  if (!url) return IMAGE_PLACEHOLDER;

  return String(url).startsWith('http')
    ? String(url)
    : `${API_HOST}/${String(url).replace(/^\/+/, '')}`;
};

const RevenueStatisticsPage = () => {
  const { data, loading, error, defaultRange, fetchRevenueStats } = useRevenueStatistics();
  const { selectedOrder, fetchOrderDetails, setSelectedOrder } = useOrders();
  const [from, setFrom] = useState(defaultRange.from);
  const [to, setTo] = useState(defaultRange.to);
  const [selectedDate, setSelectedDate] = useState(defaultRange.from);

  const maxRevenue = useMemo(() => {
    if (!data.series.length) return 0;
    return Math.max(...data.series.map((x) => x.revenue));
  }, [data.series]);

  const selectedPoint = useMemo(
    () => pickSelectedRevenuePoint(data.series, selectedDate),
    [data.series, selectedDate]
  );

  useEffect(() => {
    if (!data.series.length) return;

    const preferredDate = pickPreferredRevenueDate(data.series, data.range.from);
    const currentPoint = data.series.find(
      (item) => String(item.date).slice(0, 10) === selectedDate
    );

    if (!currentPoint || (Number(currentPoint.orderCount ?? 0) === 0 && preferredDate !== selectedDate)) {
      setSelectedDate(preferredDate);
    }
  }, [data.range.from, data.series, selectedDate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = await fetchRevenueStats({ from, to });
    setSelectedDate(pickPreferredRevenueDate(result?.series || [], result?.range?.from || from));
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Revenue Statistics</h2>
        <p className="text-sm text-slate-500">
          Doanh thu chỉ tính đơn giao thành công trong khoảng thời gian đã chọn.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-100 bg-white/95 p-4 md:grid-cols-4"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">From</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="flex items-end md:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-800 px-4 py-2 font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
          >
            {loading ? 'Loading...' : 'Apply Filter'}
          </button>
        </div>
      </form>

      {error ? (
        <div className="mb-6 rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      ) : null}

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Revenue</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {formatCurrency(data.summary.totalRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Orders</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{data.summary.totalOrders}</p>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Average Order Value</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {formatCurrency(data.summary.averageOrderValue)}
          </p>
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Revenue By Day</h3>
          <span className="text-xs text-slate-500">
            {formatDate(data.range.from)} - {formatDate(data.range.to)}
          </span>
        </div>

        {data.series.length === 0 ? (
          <p className="text-sm text-slate-500">No data in selected range.</p>
        ) : (
          <div className="space-y-3">
            {data.series.map((row) => {
              const width = maxRevenue > 0 ? Math.max((row.revenue / maxRevenue) * 100, 2) : 0;
              const isSelected = String(row.date).slice(0, 10) === selectedDate;

              return (
                <button
                  key={row.date}
                  type="button"
                  onClick={() => setSelectedDate(String(row.date).slice(0, 10))}
                  className={`grid w-full grid-cols-1 gap-2 rounded-xl px-2 py-2 text-left transition md:grid-cols-[140px_1fr_180px_120px] md:items-center ${
                    isSelected ? 'bg-blue-50 ring-1 ring-blue-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="text-sm font-medium text-slate-600">{formatDate(row.date)}</div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                  <div className="text-sm font-semibold text-slate-800 md:text-right">
                    {formatCurrency(row.revenue)}
                  </div>
                  <div className="text-sm text-slate-500 md:text-right">
                    {row.orderCount} orders
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-4">
          <div>
            <h3 className="font-semibold text-slate-800">Đơn hàng trong ngày</h3>
            <p className="text-xs text-slate-500">
              {selectedPoint ? `Ngày ${formatDate(selectedPoint.date)}` : 'Chưa có dữ liệu'}
            </p>
          </div>
          {selectedPoint ? (
            <span className="text-xs font-semibold text-slate-500">
              {selectedPoint.orderCount} đơn giao thành công
            </span>
          ) : null}
        </div>

        <table className="w-full text-left">
          <thead className="text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Mã đơn</th>
              <th className="px-4 py-3">Khách hàng</th>
              <th className="px-4 py-3">Giờ đặt</th>
              <th className="px-4 py-3 text-right">Tổng tiền</th>
              <th className="px-4 py-3 text-right">Thanh toán</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(selectedPoint?.orders || []).length > 0 ? (
              selectedPoint.orders.map((order) => (
                <tr key={order.orderId}>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-700">#{order.orderId}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {order.customerName || `KH #${order.customerId}`}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{formatTime(order.orderTime)}</td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-slate-800">
                    {formatCurrency(order.grandTotal)}
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-slate-600">
                    {PAYMENT_STATUS_LABEL[order.paymentStatus] || 'Chưa thanh toán'}
                  </td>
                  <td className="px-4 py-3 text-right text-sm">
                    <button
                      type="button"
                      onClick={() => fetchOrderDetails(order.orderId)}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      Xem chi tiết
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-sm text-slate-500">
                  Không có đơn giao thành công trong ngày này.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Chi tiết đơn hàng</h3>
                <p className="mt-1 text-sm text-slate-500">Order #{selectedOrder.orderID}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 md:grid-cols-2">
              <div>
                <span className="font-semibold text-slate-800">Ngày đặt:</span>{' '}
                {formatDateTime(selectedOrder.orderTime)}
              </div>
              <div>
                <span className="font-semibold text-slate-800">Thanh toán:</span>{' '}
                {PAYMENT_STATUS_LABEL[selectedOrder.paymentStatus] || 'Chưa thanh toán'}
              </div>
              <div>
                <span className="font-semibold text-slate-800">Tạm tính:</span>{' '}
                {formatCurrency(selectedOrder.subtotal)}
              </div>
              <div>
                <span className="font-semibold text-slate-800">Tổng tiền:</span>{' '}
                {formatCurrency(selectedOrder.grandTotal)}
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {(selectedOrder.details || []).map((item, index) => (
                <div
                  key={`${item.productVariantID || item.name}-${index}`}
                  className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4"
                >
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.name || 'Order item'}
                    className="h-16 w-16 rounded-2xl bg-slate-50 object-cover"
                    onError={(e) => {
                      e.currentTarget.src = IMAGE_PLACEHOLDER;
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">{item.name}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.optionSummary || 'Không có phân loại'} • x{item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    {formatCurrency((Number(item.unitPrice) || 0) * (Number(item.quantity) || 0))}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default RevenueStatisticsPage;
