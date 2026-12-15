import axios from "../../config/axios";

const authConfig = (accessToken) => (
  accessToken
    ? { headers: { Authorization: `Bearer ${accessToken}` } }
    : {}
);

export const customerCheckoutApi = {
  checkout: (accessToken, body = {}) => {
    return axios.post("/orders/checkout", body, authConfig(accessToken));
  },
  getOrderDetails: (orderId, accessToken) => {
    return axios.get(`/orders/${orderId}`, authConfig(accessToken));
  },
  trackOrder: (orderId, phone) => {
    return axios.get("/orders/track", {
      params: {
        orderId,
        phone
      }
    });
  }
};

