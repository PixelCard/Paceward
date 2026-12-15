import { useState, useEffect } from 'react';
import accountApi from '../api/Auth/accounts';
import { useAuth } from '../Context/AuthProvider';

const useAccounts = () => {
    const [accounts, setAccounts] = useState([]);
    const [filteredAccounts, setFilteredAccounts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    // State quản lý filter theo Role (0 = All)
    const [selectedRole, setSelectedRole] = useState(0); 

    const { auth } = useAuth();

    // Hàm load dữ liệu
    const fetchAccounts = async () => {
        if (!auth?.accessToken) return;
        setIsLoading(true);
        try {
            let response;
            if (selectedRole === 0) {
                response = await accountApi.getAll(auth.accessToken);
            } else {
                response = await accountApi.getByRole(selectedRole, auth.accessToken);
            }
            
            const data = (response.data || []).map((acc) => ({
                ...acc,
                // Backend DTO is `IsLocked` -> JSON `isLocked`
                isLocked: Boolean(acc?.isLocked ?? acc?.islocked)
            }));
            setAccounts(data);
            setFilteredAccounts(data);
        } catch (err) {
            console.error(err);
            setError('Không thể tải danh sách tài khoản.');
        } finally {
            setIsLoading(false);
        }
    };

    // Gọi API khi Role thay đổi hoặc mới vào trang
    useEffect(() => {
        fetchAccounts();
    }, [auth.accessToken, selectedRole]);

    // Xử lý Search Client-side
    useEffect(() => {
        if (!searchTerm) {
            setFilteredAccounts(accounts);
        } else {
            const lowerTerm = searchTerm.toLowerCase();
            const filtered = accounts.filter(acc => 
                acc.email?.toLowerCase().includes(lowerTerm) ||
                acc.userName?.toLowerCase().includes(lowerTerm)
            );
            setFilteredAccounts(filtered);
        }
    }, [searchTerm, accounts]);

    // Hàm xử lý Khóa
    const lockAccount = async (id, reason, date) => {
        try {
            await accountApi.lock(id, { 
                reason: reason, 
                toUtc: date ? new Date(date).toISOString() : null 
            }, auth.accessToken);
            
            await fetchAccounts(); // Load lại data sau khi khóa
            return { success: true };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || "Lỗi khi khóa" };
        }
    };

    // Hàm xử lý Mở khóa
    const unlockAccount = async (id, reason) => {
        try {
            await accountApi.unlock(id, { reason: reason }, auth.accessToken);
            await fetchAccounts();
            return { success: true };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || "Lỗi khi mở khóa" };
        }
    };

    const getAccountDetail = async (id) => {
        const response = await accountApi.getDetail(id, auth.accessToken);
        return response.data;
    };

    const createAccount = async (payload) => {
        try {
            await accountApi.create(payload, auth.accessToken);
            await fetchAccounts();
            return { success: true };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || "Loi khi tao tai khoan." };
        }
    };

    const updateAccount = async (id, payload) => {
        try {
            await accountApi.update(id, payload, auth.accessToken);
            await fetchAccounts();
            return { success: true };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || "Loi khi cap nhat tai khoan." };
        }
    };

    return {
        accounts: filteredAccounts,
        isLoading,
        error,
        searchTerm,
        setSearchTerm,
        selectedRole,
        setSelectedRole,
        lockAccount,
        unlockAccount,
        getAccountDetail,
        createAccount,
        updateAccount,
        refreshAccounts: fetchAccounts
    };
};

export default useAccounts;
