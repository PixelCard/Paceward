import axios from "axios";

// Đổi URL này theo cấu hình thực tế của bạn (ví dụ lấy từ biến môi trường)
const API_HOST = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const BASE_URL = `${API_HOST}/api/product-variants`;

const productVariantsApi = {

    getAll: (productId) => {
    const config = productId ? { params: { productId } } : {};
    return axios.get(BASE_URL, config);
  },

  getById: (id) => {
    return axios.get(`${BASE_URL}/${id}`);
  },

  create: (data) => {
    return axios.post(BASE_URL, data);
  },

  update: (id, data) => {
    return axios.put(`${BASE_URL}/${id}`, data);
  },

  //delete product variant
  delete: (id) => {
    return axios.delete(`${BASE_URL}/${id}`);
  },
};

export default productVariantsApi;
