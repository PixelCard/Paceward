import { useState, useCallback, useRef } from 'react';
import * as orderApi from '../api/Auth/orders';
import notify from '../utils/notify';
import { useAuth } from '../Context/AuthProvider';
import useRefreshToken from './useRefreshToken';
import { buildOrderQuery } from '../pages/Admin/Order/orderManagement.logic';

const useOrders = () => {
    const { auth } = useAuth();
    const refresh = useRefreshToken();
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, total: 0, pageSize: 10 });
    const lastQueryRef = useRef({ page: 1, pageSize: 10 });

    const getAccessToken = useCallback(async () => {
        if (auth?.accessToken) return auth.accessToken;
        const refreshed = await refresh();
        return refreshed?.accessToken || '';
    }, [auth?.accessToken, refresh]);

    const withAuthRetry = useCallback(async (apiCall) => {
        try {
            const accessToken = await getAccessToken();
            return await apiCall(accessToken);
        } catch (err) {
            if (err?.response?.status !== 401) throw err;
            const refreshed = await refresh();
            const retryToken = refreshed?.accessToken || '';
            return await apiCall(retryToken);
        }
    }, [getAccessToken, refresh]);

    const fetchOrders = useCallback(async (query) => {
        const effectiveQuery = buildOrderQuery(query || lastQueryRef.current || { page: 1, pageSize: 10 });
        lastQueryRef.current = effectiveQuery;
        setLoading(true);
        try {
            const res = await withAuthRetry((token) => orderApi.getAllOrders(effectiveQuery, token));
            setOrders(res.data.items);
            setPagination({
                page: res.data.page,
                total: res.data.total,
                pageSize: res.data.pageSize || effectiveQuery.pageSize
            });
        } catch (err) {
            console.error("Fetch orders failed", {
                message: err?.message,
                status: err?.response?.status,
                data: err?.response?.data
            });
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }, [withAuthRetry]);

    const fetchOrderDetails = async (id) => {
        setLoading(true);
        try {
            const res = await withAuthRetry((token) => orderApi.getOrderDetails(id, token));
            setSelectedOrder(res.data);
            return res.data;
        } catch (err) {
            notify.failed(err.response?.data?.message || "Order not found");
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus, note = "") => {
        try {
            await withAuthRetry((token) => orderApi.updateOrderStatus(id, { newStatus, note }, token));
            return true;
        } catch (err) {
            notify.failed(err.response?.data?.message || "Update failed");
            return false;
        }
    };

    const handleCancel = async (id, reason) => {
        try {
            await withAuthRetry((token) => orderApi.cancelOrder(id, { reason }, token));
            return true;
        } catch (err) {
            notify.failed(err.response?.data?.message || "Cancel failed");
            return false;
        }
    };

    return { orders, selectedOrder, loading, pagination, fetchOrders, fetchOrderDetails, updateStatus, handleCancel, setSelectedOrder };
};

export default useOrders;
