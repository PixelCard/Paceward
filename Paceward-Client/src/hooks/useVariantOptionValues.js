// src/hooks/useVariantOptionValues.js
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../Context/AuthProvider";
import variantOptionValuesApi from "../api/Product/variantOptionValues";

const LOG_SCOPE = "[VariantOptionValues]";

const getErrorInfo = (e) => ({
  message: e?.message || "Unknown error",
  httpStatus: e?.response?.status ?? null,
  responseData: e?.response?.data ?? null,
});

const getBackendMessage = (e) => {
  const data = e?.response?.data;
  if (typeof data === "string") return data;
  return data?.message || data?.error || null;
};

const useVariantOptionValues = (initialVariantId = null) => {
  const { auth } = useAuth();
  const token = auth?.accessToken;

  const [variantId, setVariantId] = useState(initialVariantId);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const canCall = useMemo(() => !!token, [token]);

  const refreshByVariantId = useCallback(
    async (vId = variantId) => {
      if (!canCall || !vId) return;
      console.log(`${LOG_SCOPE}[READ] refreshByVariantId:start`, { variantId: vId });
      setIsLoading(true);
      setError(null);
      try {
        const res = await variantOptionValuesApi.getByVariantId(vId, token);
        setItems(res.data || []);
        console.log(`${LOG_SCOPE}[READ] refreshByVariantId:success`, {
          variantId: vId,
          count: Array.isArray(res?.data) ? res.data.length : 0,
        });
      } catch (e) {
        console.error(`${LOG_SCOPE}[READ] refreshByVariantId:error`, {
          variantId: vId,
          ...getErrorInfo(e),
        });
        setError("Khong the tai Variant Option Values theo VariantId.");
      } finally {
        setIsLoading(false);
      }
    },
    [canCall, token, variantId]
  );

  useEffect(() => {
    if (variantId) refreshByVariantId(variantId);
  }, [variantId, refreshByVariantId]);

  const getByKey = useCallback(
    async (vId, optionalValueId) => {
      if (!canCall) return null;
      const res = await variantOptionValuesApi.getByCompositeKey(vId, optionalValueId, token);
      return res.data;
    },
    [canCall, token]
  );

  const create = useCallback(
    async (payload) => {
      if (!canCall) return { success: false, message: "Chua dang nhap." };
      console.log(`${LOG_SCOPE}[CREATE] request`, { payload });
      try {
        const res = await variantOptionValuesApi.create(payload, token);
        const vId = payload?.variantId ?? variantId;
        if (vId) await refreshByVariantId(vId);
        console.log(`${LOG_SCOPE}[CREATE] success`, {
          payload,
          result: res?.data ?? null,
          httpStatus: res?.status ?? null,
        });
        return { success: true, data: res.data };
      } catch (e) {
        const errorInfo = getErrorInfo(e);
        const backendMessage = getBackendMessage(e);
        const isOldSingleOptionRule =
          errorInfo.httpStatus === 409 &&
          String(backendMessage || "").toLowerCase().includes("mỗi variant chỉ được 1 option");
        console.error(`${LOG_SCOPE}[CREATE] error`, {
          payload,
          ...errorInfo,
          backendMessage,
        });
        return {
          success: false,
          message: isOldSingleOptionRule
            ? "Backend dang chay ban cu (moi variant chi 1 mau). Hay restart API de nhan code moi."
            : backendMessage || `Loi khi tao. HTTP ${errorInfo.httpStatus ?? "unknown"}`,
        };
      }
    },
    [canCall, token, variantId, refreshByVariantId]
  );

  const updateVariantIdById = useCallback(
    async (id, newVariantId) => {
      if (!canCall) return { success: false, message: "Chua dang nhap." };
      const currentVariantId = Number(variantId);
      if (!currentVariantId) {
        return { success: false, message: "Thieu variantId hien tai de cap nhat theo khoa kep." };
      }
      console.log(`${LOG_SCOPE}[UPDATE] request`, { id, newVariantId });
      try {
        const targetVariantId = Number(newVariantId);
        const res = await variantOptionValuesApi.updateVariantIdById(
          id,
          currentVariantId,
          targetVariantId,
          token
        );
        await refreshByVariantId(targetVariantId || currentVariantId);
        console.log(`${LOG_SCOPE}[UPDATE] success`, {
          id,
          currentVariantId,
          newVariantId,
          result: res?.data ?? null,
          httpStatus: res?.status ?? null,
        });
        return { success: true, data: res.data };
      } catch (e) {
        const errorInfo = getErrorInfo(e);
        const backendMessage = getBackendMessage(e);
        console.error(`${LOG_SCOPE}[UPDATE] error`, {
          id,
          newVariantId,
          ...errorInfo,
          backendMessage,
        });
        return {
          success: false,
          message: backendMessage || `Loi khi cap nhat. HTTP ${errorInfo.httpStatus ?? "unknown"}`,
        };
      }
    },
    [canCall, token, variantId, refreshByVariantId]
  );

  const deleteById = useCallback(
    async (id) => {
      if (!canCall) return { success: false, message: "Chua dang nhap." };
      const currentVariantId = Number(variantId);
      if (!currentVariantId) {
        return { success: false, message: "Thieu variantId hien tai de xoa theo khoa kep." };
      }
      console.log(`${LOG_SCOPE}[DELETE] request by id`, { id, variantId });
      try {
        const res = await variantOptionValuesApi.deleteById(id, currentVariantId, token);
        await refreshByVariantId(currentVariantId);
        console.log(`${LOG_SCOPE}[DELETE] success by id`, {
          id,
          variantId: currentVariantId,
          httpStatus: res?.status ?? null,
        });
        return { success: true };
      } catch (e) {
        const errorInfo = getErrorInfo(e);
        const backendMessage = getBackendMessage(e);
        console.error(`${LOG_SCOPE}[DELETE] error by id`, {
          id,
          variantId,
          ...errorInfo,
          backendMessage,
        });
        return {
          success: false,
          message: backendMessage || `Loi khi xoa (by id). HTTP ${errorInfo.httpStatus ?? "unknown"}`,
        };
      }
    },
    [canCall, token, variantId, refreshByVariantId]
  );

  const deleteByCompositeKey = useCallback(
    async (vId, optionalValueId) => {
      if (!canCall) return { success: false, message: "Chua dang nhap." };
      if (!vId || !optionalValueId) {
        return { success: false, message: "Thieu VariantId hoac OptionalValueId." };
      }

      console.log(`${LOG_SCOPE}[DELETE] request by key`, { variantId: vId, optionalValueId });
      try {
        const res = await variantOptionValuesApi.deleteByCompositeKey(vId, optionalValueId, token);
        await refreshByVariantId(vId || variantId);
        console.log(`${LOG_SCOPE}[DELETE] success by key`, {
          variantId: vId,
          optionalValueId,
          httpStatus: res?.status ?? null,
        });
        return { success: true };
      } catch (e) {
        const errorInfo = getErrorInfo(e);
        const backendMessage = getBackendMessage(e);
        const isMethodNotAllowed = errorInfo.httpStatus === 405;
        console.error(`${LOG_SCOPE}[DELETE] error by key`, {
          variantId: vId,
          optionalValueId,
          ...errorInfo,
          backendMessage,
        });
        return {
          success: false,
          message: isMethodNotAllowed
            ? "Backend dang chay ban cu (chua ho tro DELETE by-key). Hay restart API de nhan code moi."
            : backendMessage || `Loi khi xoa (by key). HTTP ${errorInfo.httpStatus ?? "unknown"}`,
        };
      }
    },
    [canCall, token, variantId, refreshByVariantId]
  );

  return {
    variantId,
    setVariantId,
    items,
    isLoading,
    error,
    refreshByVariantId,
    getByKey,
    create,
    updateVariantIdById,
    deleteById,
    deleteByCompositeKey,
  };
};

export default useVariantOptionValues;
