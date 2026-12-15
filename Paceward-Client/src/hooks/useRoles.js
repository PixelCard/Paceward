// src/hooks/useRoles.js
import { useState, useEffect } from 'react';
import { 
    getAllRoles, 
    createRole, 
    updateRole, 
    deleteRole 
} from '../api/Auth/roles';

export default function useRoles() {
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Hàm load dữ liệu
    const fetchRoles = async () => {
        setLoading(true);
        try {
            const data = await getAllRoles();
            setRoles(data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError("Không thể tải danh sách quyền.");
        } finally {
            setLoading(false);
        }
    };

    // Tự động load khi component mount
    useEffect(() => {
        fetchRoles();
    }, []);

    // Xử lý Thêm mới
    const handleCreate = async (roleData) => {
        setLoading(true);
        try {
            await createRole(roleData);
            await fetchRoles(); // Load lại danh sách mới nhất từ server
            return { success: true, message: "Tạo role thành công!" };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || "Lỗi khi tạo role." };
        } finally {
            setLoading(false);
        }
    };

    // Xử lý Cập nhật
    const handleUpdate = async (id, roleData) => {
        setLoading(true);
        try {
            await updateRole(id, roleData);
            await fetchRoles();
            return { success: true, message: "Cập nhật role thành công!" };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || "Lỗi khi cập nhật role." };
        } finally {
            setLoading(false);
        }
    };

    // Xử lý Xóa
    const handleDelete = async (id) => {
        setLoading(true);
        try {
            await deleteRole(id);
            setRoles(prev => prev.filter(r => r.idRole !== id)); // Cập nhật UI ngay lập tức
            return { success: true, message: "Xóa role thành công!" };
        } catch (err) {
            return { success: false, message: err + "Lỗi khi xóa role." };
        } finally {
            setLoading(false);
        }
    };

    return {
        roles,
        loading,
        error,
        createRole: handleCreate,
        updateRole: handleUpdate,
        deleteRole: handleDelete,
        refresh: fetchRoles
    };
}