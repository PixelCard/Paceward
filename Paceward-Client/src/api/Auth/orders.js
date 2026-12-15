import axios from '../../config/axios';

const authConfig = (accessToken) => (
    accessToken
        ? { headers: { Authorization: `Bearer ${accessToken}` } }
        : {}
);

// Lấy danh sách đơn hàng có phân trang và lọc
export const getAllOrders = (params, accessToken) => {
    return axios.get('/orders', { ...authConfig(accessToken), params });
};

// Lấy chi tiết một đơn hàng
export const getOrderDetails = (id, accessToken) => {
    return axios.get(`/orders/${id}`, authConfig(accessToken));
};

// Cập nhật trạng thái đơn hàng
export const updateOrderStatus = (id, data, accessToken) => {
    return axios.put(`/orders/${id}/status`, data, authConfig(accessToken));
};

// Hủy đơn hàng
export const cancelOrder = (id, data, accessToken) => {
    return axios.put(`/orders/${id}/cancel`, data, authConfig(accessToken));
};

export const getMyOrders = (params, accessToken) => {
    return axios.get('/orders/my', { ...authConfig(accessToken), params });
};

export const getMyOrderDetails = (id, accessToken) => {
    return axios.get(`/orders/${id}`, authConfig(accessToken));
};

export const trackOrderPublic = (orderId, phone) => {
    return axios.get('/orders/track', { params: { orderId, phone } });
};

export const trackOrdersByPhonePublic = (phone) => {
    return axios.get('/orders/track/list', { params: { phone } });
};

export const cancelMyOrder = (id, data, accessToken) => {
    return axios.put(`/orders/${id}/cancel`, data, authConfig(accessToken));
};
