import { useCallback, useEffect, useMemo, useState } from 'react';
import * as statisticsApi from '../api/statistics';
import { useAuth } from '../Context/AuthProvider';
import useRefreshToken from './useRefreshToken';
import { normalizeRevenueStatisticsResponse } from './useRevenueStatistics.helpers';

const toDateInputValue = (date) => date.toISOString().slice(0, 10);

const buildDefaultRange = () => {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 6);

  return {
    from: toDateInputValue(from),
    to: toDateInputValue(to),
  };
};

const createEmptyData = (range) => ({
  summary: {
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
  },
  series: [],
  range: {
    from: range.from,
    to: range.to,
  },
});

const useRevenueStatistics = () => {
  const { auth } = useAuth();
  const refresh = useRefreshToken();
  const defaultRange = useMemo(() => buildDefaultRange(), []);
  const [data, setData] = useState(() => createEmptyData(defaultRange));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getAccessToken = useCallback(async () => {
    if (auth?.accessToken) return auth.accessToken;
    const refreshed = await refresh();
    return refreshed?.accessToken || '';
  }, [auth?.accessToken, refresh]);

  const fetchRevenueStats = useCallback(
    async (filters = {}) => {
      const requestRange = {
        from: filters.from || defaultRange.from,
        to: filters.to || defaultRange.to,
      };

      setLoading(true);
      setError('');

      try {
        const accessToken = await getAccessToken();
        const res = await statisticsApi.getRevenueStatistics({
          from: requestRange.from,
          to: requestRange.to,
          groupBy: 'day',
        }, accessToken);

        const normalized = normalizeRevenueStatisticsResponse(res.data, requestRange);
        setData(normalized);
        return normalized;
      } catch (err) {
        const message =
          err?.response?.data?.message || err?.message || 'Failed to load revenue statistics';
        setError(message);
        setData(createEmptyData(requestRange));
        return null;
      } finally {
        setLoading(false);
      }
    },
    [defaultRange, getAccessToken]
  );

  useEffect(() => {
    fetchRevenueStats();
  }, [fetchRevenueStats]);

  return {
    data,
    loading,
    error,
    defaultRange,
    fetchRevenueStats,
  };
};

export default useRevenueStatistics;
