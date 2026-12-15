import { useState, useEffect } from 'react';
import customerApi from '../api/Customer/customerApi';
import { useAuth } from '../Context/AuthProvider';

const useCustomers = () => {
    const [customers, setCustomers] = useState([]); // Data gốc
    const [filteredCustomers, setFilteredCustomers] = useState([]); // Data đã lọc theo search
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // 2. Lấy AccessToken từ Context ra
    const { auth } = useAuth(); 

    useEffect(() => {
        const fetchCustomers = async () => {
            // Nếu chưa đăng nhập hoặc không có token thì đừng gọi API tốn công
            if (!auth?.accessToken) return; 

            try {
                setIsLoading(true);
                // 3. Truyền token vào hàm API
                const response = await customerApi.getAll(auth.accessToken);

                // Giả sử Backend trả về mảng trực tiếp hoặc response.data
                const data = response.data || []; 
                setCustomers(data);
                setFilteredCustomers(data);

            } catch (err) {
                console.error(err);
                // Nếu lỗi 403 (Forbidden) thì báo không có quyền
                if (err.response?.status === 403) {
                    setError('Bạn không có quyền Admin để xem danh sách này.');
                } else {
                    setError('Không thể tải danh sách khách hàng.');
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchCustomers();
    }, [auth.accessToken]);

    // Logic tìm kiếm (Mỗi khi searchTerm thay đổi)
    useEffect(() => {
        if (!searchTerm) {
            setFilteredCustomers(customers);
        } else {
            const lowerTerm = searchTerm.toLowerCase();
            const filtered = customers.filter(c => 
                c.name?.toLowerCase().includes(lowerTerm) || 
                c.sdt?.includes(searchTerm) ||
                c.email?.toLowerCase().includes(lowerTerm) 
            );
            setFilteredCustomers(filtered);
        }
    }, [searchTerm, customers]);

    return { 
        customers: filteredCustomers, // Trả về danh sách đã lọc
        isLoading, 
        error, 
        searchTerm, 
        setSearchTerm 
    };
};

export default useCustomers;
