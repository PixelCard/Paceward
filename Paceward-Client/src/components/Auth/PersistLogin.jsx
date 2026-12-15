import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import useRefreshToken from "../../hooks/useRefreshToken";
import { useAuth } from "../../Context/AuthProvider";

const PersistLogin = () => {
    const [isLoading, setIsLoading] = useState(true);

    const refresh = useRefreshToken();
    
    const { auth } = useAuth();

    useEffect(() => {
        // Hàm này chạy khi F5 trang
        const verifyRefreshToken = async () => {
            try {
                // Cố gắng xin token mới
                await refresh();
            } catch (err) {
                console.error("Lỗi refresh token:", err);
            } finally {
                // Dù thành công hay thất bại cũng tắt loading
                setIsLoading(false);
            }
        }

        // Logic: Nếu chưa có AccessToken thì mới đi xin. Có rồi thì thôi.
        !auth?.accessToken ? verifyRefreshToken() : setIsLoading(false);

    }, []);

    // Trong lúc đang xin token thì hiện màn hình Loading
    return (
        <>
            {isLoading 
                ? <p>Đang tải lại dữ liệu...</p> 
                : <Outlet /> // Outlet chính là các trang con (AdminDashboard, Home...)
            }
        </>
    );
};

export default PersistLogin;