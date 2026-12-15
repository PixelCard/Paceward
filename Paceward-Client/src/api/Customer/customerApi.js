import axios from '../../config/axios';

const authConfig = (accessToken) => (
    accessToken
        ? { headers: { Authorization: `Bearer ${accessToken}` } }
        : {}
);

const customerApi = {
    getAll: async (accessToken) => {
        return await axios.get('/customers', authConfig(accessToken));
    },

    getById: async (id, accessToken) => {
        return await axios.get(`/customers/${id}`, authConfig(accessToken));
    },

    getByUserId: async (userId, accessToken) => {
        return await axios.get(`/customers/by-user/${userId}`, authConfig(accessToken));
    },

    // Giữ lại hàm updateMe từ HEAD
    updateMe: async (payload, accessToken) => {
        return await axios.put('/customers/me', payload, authConfig(accessToken));
    },

    // Thêm hàm getMyLoyalty từ commit mới
    getMyLoyalty: async (accessToken) => {
        return await axios.get('/customers/me/loyalty', authConfig(accessToken));
    },
};

export default customerApi;
