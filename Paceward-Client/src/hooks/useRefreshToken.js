import { useCallback } from 'react';
import axios from '../config/axios';
import { useAuth } from '../Context/AuthProvider';

const useRefreshToken = () => {
    const { setAuth } = useAuth();

    const refresh = useCallback(async () => {
        // Gọi API Refresh (trình duyệt tự gửi kèm Cookie)
        const response = await axios.post('/Token/refresh');

        // Lấy được token mới thì lưu lại vào Context
        setAuth(prev => {
            return { 
                ...prev, 
                accessToken: response.data.accessToken, 
                accountId: response.data.accountId ?? prev?.accountId ?? null,
                role: response.data.role,
                user: response.data.user
            }
        });
        
        return response.data;
    }, [setAuth]);

    return refresh;
};

export default useRefreshToken;
