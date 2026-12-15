export const normalizeRevenueStatisticsResponse = (payload, fallbackRange) => {
  const summary = payload?.summary ?? {};
  const series = Array.isArray(payload?.series) ? payload.series : [];
  const range = payload?.range ?? {};

  return {
    summary: {
      totalRevenue: Number(summary.totalRevenue ?? 0),
      totalOrders: Number(summary.totalOrders ?? 0),
      averageOrderValue: Number(summary.averageOrderValue ?? 0),
    },
    series: series.map((item) => ({
      date: item.date,
      revenue: Number(item.revenue ?? 0),
      orderCount: Number(item.orderCount ?? 0),
      orders: Array.isArray(item.orders)
        ? item.orders.map((order) => ({
            orderId: Number(order.orderId ?? 0),
            customerId: Number(order.customerId ?? 0),
            customerName: String(order.customerName ?? '').trim(),
            orderTime: order.orderTime ?? null,
            grandTotal: Number(order.grandTotal ?? 0),
            orderStatus: Number(order.orderStatus ?? 0),
            paymentStatus: Number(order.paymentStatus ?? 0),
          }))
        : [],
    })),
    range: {
      from: range.from ? String(range.from).slice(0, 10) : fallbackRange.from,
      to: range.to ? String(range.to).slice(0, 10) : fallbackRange.to,
    },
  };
};

export const pickSelectedRevenuePoint = (series, selectedDate) => {
  if (!Array.isArray(series) || series.length === 0) return null;
  if (!selectedDate) return series[0];

  return series.find((item) => String(item.date).slice(0, 10) === selectedDate) ?? series[0];
};

export const pickPreferredRevenueDate = (series, fallbackDate) => {
  if (!Array.isArray(series) || series.length === 0) return fallbackDate || '';

  const firstWithOrders = series.find((item) => Number(item.orderCount ?? 0) > 0);
  if (firstWithOrders?.date) {
    return String(firstWithOrders.date).slice(0, 10);
  }

  return fallbackDate || String(series[0].date).slice(0, 10);
};
