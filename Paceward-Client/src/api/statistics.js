import axios from '../config/axios';

const authConfig = (accessToken) => (
  accessToken
    ? { headers: { Authorization: `Bearer ${accessToken}` } }
    : {}
);

export const getRevenueStatistics = (params, accessToken) => {
  return axios.get('/statistics/revenue', {
    ...authConfig(accessToken),
    params,
  });
};
