import axios from '../../config/axios';

const authConfig = (accessToken) => (
  accessToken
    ? { headers: { Authorization: `Bearer ${accessToken}` } }
    : {}
);

export const productQuestionApi = {
  getByProduct: (productId, accessToken) => axios.get(`/product-questions/products/${productId}`, authConfig(accessToken)),
  create: (payload, accessToken) => axios.post('/product-questions', payload, authConfig(accessToken)),
  getForAdmin: (accessToken, answered) =>
    axios.get('/product-questions/admin', {
      ...authConfig(accessToken),
      params: typeof answered === 'boolean' ? { answered } : {}
    }),
  answer: (productQuestionThreadId, payload, accessToken) =>
    axios.put(`/product-questions/${productQuestionThreadId}/answer`, payload, authConfig(accessToken))
};
