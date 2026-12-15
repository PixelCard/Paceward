import axios from '../../config/axios';

const authConfig = (accessToken) => (
  accessToken
    ? { headers: { Authorization: `Bearer ${accessToken}` } }
    : {}
);

export const reviewApi = {
  getByProduct: (productId) => axios.get(`/reviews/products/${productId}`),
  getMyOrderReviewStatus: (orderId, accessToken) => axios.get(`/reviews/orders/${orderId}/mine`, authConfig(accessToken)),
  create: (payload, accessToken) => axios.post('/reviews', payload, authConfig(accessToken))
};
