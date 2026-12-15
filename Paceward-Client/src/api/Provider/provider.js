import axios from 'axios';

const API_HOST = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const BASE_URL = `${API_HOST}/api/providers`;

// 1. Lấy danh sách
export const getAllProviders = async () => {
    const response = await axios.get(BASE_URL); 
    return response.data;
};

// 2. Tạo mới
export const createProvider = async (providerData) => {
    // Input: { providerName: "..." }
    const response = await axios.post(BASE_URL, providerData);
    return response.data;
};

// 3. Cập nhật
export const updateProvider = async (id, providerData) => {
    // Input: { providerName: "..." }
    const response = await axios.put(`${BASE_URL}/${id}`, providerData);
    return response.data;
};

// 4. Xóa
export const deleteProvider = async (id) => {
    // Backend Provider chỉ cần ID trên URL
    const response = await axios.delete(`${BASE_URL}/${id}`);
    return response.data;
};
