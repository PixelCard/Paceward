// src/api/variantOptionValues.js
import axios from "../../config/axios";

const variantOptionValuesApi = {
  // GET: /variant-option-values/by-variant/{variantId}
  getByVariantId: async (variantId, accessToken) => {
    return await axios.get(`/variant-option-values/by-variant/${variantId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },

  // GET: /variant-option-values/by-key?variantId=1&optionalValueId=2
  getByCompositeKey: async (variantId, optionalValueId, accessToken) => {
    return await axios.get(`/variant-option-values/by-key`, {
      params: { variantId, optionalValueId },
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },

  // POST: /variant-option-values
  create: async (data, accessToken) => {
    return await axios.post(`/variant-option-values`, data, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },

  // Legacy route: PUT /variant-option-values/{optionalValueId}?variantId={currentVariantId}
  // Body is newVariantId.
  updateVariantIdById: async (optionalValueId, currentVariantId, newVariantId, accessToken) => {
    return await axios.put(`/variant-option-values/${optionalValueId}`, newVariantId, {
      params: { variantId: currentVariantId },
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },

  // Legacy route: DELETE /variant-option-values/{optionalValueId}?variantId={currentVariantId}
  deleteById: async (optionalValueId, currentVariantId, accessToken) => {
    return await axios.delete(`/variant-option-values/${optionalValueId}`, {
      params: { variantId: currentVariantId },
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },

  // DELETE: /variant-option-values/by-key?variantId=1&optionalValueId=2
  deleteByCompositeKey: async (variantId, optionalValueId, accessToken) => {
    return await axios.delete(`/variant-option-values/by-key`, {
      params: { variantId, optionalValueId },
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },
};

export default variantOptionValuesApi;
