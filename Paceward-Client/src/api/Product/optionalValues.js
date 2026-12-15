import axios from "../../config/axios";

const optionalValuesApi = {
  getAll: async (accessToken) => {
    return await axios.get("/optional-values", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },

  create: async (data, accessToken) => {
    return await axios.post("/optional-values", data, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },
};

export default optionalValuesApi;
