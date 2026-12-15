import axios from "axios";

const API_HOST = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const BASE_URL = `${API_HOST}/api/variant-images`;
const unwrapRows = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.value)) return payload.value;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
};

export const getImagesByVariantId = async (variantId) => {
  const response = await axios.get(`${BASE_URL}/by-variant/${variantId}`);
  return unwrapRows(response.data);
};

const buildVariantImageFormData = (data) => {
  // data: { variantId, optionalValueId?, imageFile?, url?, sortOrder, descriptionImg }
  const formData = new FormData();
  formData.append("VariantId", data.variantId);

  if (data.optionalValueId != null && Number(data.optionalValueId) > 0) {
    formData.append("OptionalValueId", String(data.optionalValueId));
  }

  if (data.imageFile) {
    formData.append("ImageFile", data.imageFile);
  }
  if (typeof data.url === "string" && data.url.trim()) {
    formData.append("Url", data.url.trim());
  }

  formData.append("SortOrder", data.sortOrder || 0);
  formData.append("DescriptionImg", data.descriptionImg || "");
  return formData;
};

export const createVariantImage = async (data) => {
  const formData = buildVariantImageFormData(data);

  const response = await axios.post(BASE_URL, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const deleteVariantImage = async (id) => {
  const response = await axios.delete(`${BASE_URL}/${id}`);
  return response.data;
};

export const updateVariantImage = async (id, data) => {
  const response = await axios.put(`${BASE_URL}/${id}`, data);
  return response.data;
};

export const getSharedImagesByOptionValue = async ({ variantId, optionalValueId }) => {
  const response = await axios.get(`${BASE_URL}/shared/by-option-value`, {
    params: { variantId, optionalValueId },
  });
  return unwrapRows(response.data);
};

export const createSharedVariantImage = async (data) => {
  const formData = buildVariantImageFormData(data);
  const response = await axios.post(`${BASE_URL}/shared`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const deleteSharedVariantImage = async (id) => {
  const response = await axios.delete(`${BASE_URL}/shared/${id}`);
  return response.data;
};
