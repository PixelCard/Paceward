import axios from '../../config/axios';

const accountApi = {
    // Lấy tất cả tài khoản
    getAll: async (accessToken) => {
        return await axios.get('/accounts', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
    },

    // Lấy theo Role
    getByRole: async (roleId, accessToken) => {
        return await axios.get(`/accounts/by-role/${roleId}`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
    },

    getDetail: async (id, accessToken) => {
        return await axios.get(`/accounts/${id}/detail`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
    },

    create: async (payload, accessToken) => {
        return await axios.post('/accounts', payload, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
    },

    update: async (id, payload, accessToken) => {
        return await axios.put(`/accounts/${id}`, payload, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
    },

    // Khóa tài khoản
    // Body: { reason: "string", toUtc: "date" }
    lock: async (id, data, accessToken) => {
        return await axios.post(`/accounts/${id}/lock`, data, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
    },

    // Mở khóa tài khoản
    // Body: { reason: "string" }
    unlock: async (id, data, accessToken) => {
        return await axios.post(`/accounts/${id}/unlock`, data, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
    }
};

export default accountApi;
