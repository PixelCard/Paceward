import axios from '../../config/axios';

const authConfig = (accessToken) => (
  accessToken
    ? { headers: { Authorization: `Bearer ${accessToken}` } }
    : {}
);

export const voucherApi = {
  getCampaigns: (accessToken, isActive) =>
    axios.get('/vouchers/campaigns', {
      ...authConfig(accessToken),
      params: typeof isActive === 'boolean' ? { isActive } : {}
    }),

  createCampaign: (payload, accessToken) =>
    axios.post('/vouchers/campaigns', payload, authConfig(accessToken)),

  updateCampaign: (id, payload, accessToken) =>
    axios.put(`/vouchers/campaigns/${id}`, payload, authConfig(accessToken)),

  getRedeemable: (accessToken) =>
    axios.get('/vouchers/redeemable', authConfig(accessToken)),

  redeem: (campaignId, accessToken) =>
    axios.post(`/vouchers/campaigns/${campaignId}/redeem`, {}, authConfig(accessToken)),

  getMyVouchers: (accessToken) =>
    axios.get('/vouchers/my', authConfig(accessToken))
};
