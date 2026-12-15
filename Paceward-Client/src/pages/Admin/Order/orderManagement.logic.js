export const getAvailableOrderActions = (orderStatus) => {
  if (orderStatus === 1) return [{ label: 'Duyệt đơn', nextStatus: 2 }];
  if (orderStatus === 2) return [{ label: 'Bắt đầu giao hàng', nextStatus: 3 }];
  if (orderStatus === 3) {
    return [
      { label: 'Giao thành công', nextStatus: 4 },
      { label: 'Giao thất bại', nextStatus: 6, tone: 'warning' },
    ];
  }

  return [];
};

export const buildOrderQuery = (filters = {}) => {
  const result = {
    page: Number(filters.page) > 0 ? Number(filters.page) : 1,
    pageSize: Number(filters.pageSize) > 0 ? Number(filters.pageSize) : 10,
  };

  if (filters.from) result.from = filters.from;
  if (filters.to) result.to = filters.to;

  if (filters.orderStatus !== '' && filters.orderStatus !== undefined && filters.orderStatus !== null) {
    result.orderStatus = Number(filters.orderStatus);
  }

  if (filters.customerId !== '' && filters.customerId !== undefined && filters.customerId !== null) {
    result.customerId = Number(filters.customerId);
  }

  return result;
};
