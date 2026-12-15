import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useRefreshToken from './useRefreshToken';
import { useAuth } from '../Context/AuthProvider';

const useAutoLogin = () => {
    const [isLoading, setIsLoading] = useState(true);
    const refresh = useRefreshToken();
    const { auth } = useAuth();
    const navigate = useNavigate();

    // Hàm phụ để điều hướng (Thêm setTimeout vào đây để loading)
    const navigateBasedOnRole = (role) => {
        setTimeout(() => {
            if (role === 'Admin') navigate('/admin-dashboard');
            else if (role === 'Customer') navigate('/home');
            else navigate('/');
        }, 5000); 
    };

    useEffect(() => {
        const checkLogin = async () => {
            try {
                if (auth?.accessToken) {
                    navigateBasedOnRole(auth.role);
                    return; 
                }

                const data = await refresh(); 
                if (data && data.role) {
                     navigateBasedOnRole(data.role);
                } else {
                    // Nếu không có data (không tự đăng nhập được)
                    setIsLoading(false);
                }

            } catch (error) {
                console.log("Không thể tự động đăng nhập:", error);
                // Lỗi cũng tắt loading ngay để người dùng tự gõ form
                setIsLoading(false);
            }
        };

        checkLogin();
    }, []);

    return isLoading;
};

export default useAutoLogin;