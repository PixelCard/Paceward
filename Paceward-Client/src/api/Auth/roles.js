// src/api/roles.js
import axios from 'axios';

// LƯU Ý: Đổi port 7000 thành port thực tế của Backend bạn (xem trong Swagger hoặc launchSettings.json)
const API_HOST = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const BASE_URL = `${API_HOST}/api/roles`;

// 1. Lấy danh sách (GET /api/roles)
export const getAllRoles = async () => {
    const response = await axios.get(BASE_URL);
    return response.data;
};

// 2. Tạo mới (POST /api/roles)
export const createRole = async (roleData) => {
    // roleData nên khớp với RoleDTOInput bên C# (vd: { tenRole: "Admin" })
    const response = await axios.post(BASE_URL, roleData);
    return response.data;
};

// 3. Cập nhật (PUT /api/roles/{id})
export const updateRole = async (id, roleData) => {
    const response = await axios.put(`${BASE_URL}/${id}`, roleData);
    return response.data;
};

// 4. Xóa (DELETE /api/roles/{id})
export const deleteRole = async (id) => {
    const response = await axios.delete(`${BASE_URL}/${id}`);
    return response.data;
};
