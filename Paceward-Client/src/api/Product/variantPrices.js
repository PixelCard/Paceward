import axios from 'axios';

// Đảm bảo port này khớp với Backend của bạn (5000 hoặc 7000...)
const API_HOST = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const BASE_URL = `${API_HOST}/api/variant-prices`;

const variantPricesApi = {
  // 1. Tạo mới giá
  create: (data) => {
    return axios.post(BASE_URL, data);
  },

  // 2. Lấy chi tiết cấu hình giá theo ID (của bảng VariantPrice)
  getById: (id) => {
    return axios.get(`${BASE_URL}/${id}`);
  },

  // 3. Cập nhật giá (Controller Backend của bạn dùng PUT không cần ID trên URL, chỉ cần body)
  update: (data) => {
    return axios.put(BASE_URL, data);
  },

  // 4. Xóa giá
  delete: (id) => {
    return axios.delete(`${BASE_URL}/${id}`);
  },

  // 5. Lấy giá ĐÃ ĐƯỢC TÍNH TOÁN (Logic Decorator & Strategy)
  getCalculatedPrice: (id, params = {}, config = {}) => {
    return axios.get(`${BASE_URL}/${id}/calculate`, { params, ...config });
  },

  // Gọi API: GET /api/variant-prices?variantId=...&optionalValueId=...
  getAllByVariantId: (variantId, optionalValueId = null) => {
    const params = { variantId };
    if (optionalValueId != null && Number(optionalValueId) > 0) {
      params.optionalValueId = Number(optionalValueId);
    }
    return axios.get(BASE_URL, { params });
  }
};

export default variantPricesApi;
