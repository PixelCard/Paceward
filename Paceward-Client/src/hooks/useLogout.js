import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/AuthProvider';
import { logoutApi } from '../api/Auth/auth';

const useLogout = () => {
    const { setAuth } = useAuth();
    const navigate = useNavigate();

    const logout = async () => {
        try {
            // 1. Gọi BE để xóa session/cookie
            await logoutApi();
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            // 2. Xóa sạch state ở FE dù API có lỗi hay không
            setAuth({});
            // 3. Chuyển về trang login
            navigate('/login');
        }
    };

    return logout;
};

export default useLogout;