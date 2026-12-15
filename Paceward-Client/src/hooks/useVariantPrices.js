import { useState, useCallback } from "react";
import variantPricesApi from "../api/Product/variantPrices";
import notify from "../utils/notify";

const useVariantPrices = () => {
  const [loading, setLoading] = useState(false);
  const [priceConfig, setPriceConfig] = useState(null);
  const [calculatedData, setCalculatedData] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);

  const fetchPriceConfig = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await variantPricesApi.getById(id);
      setPriceConfig(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCalculatedPrice = useCallback(async (variantPriceId) => {
    try {
      const res = await variantPricesApi.getCalculatedPrice(variantPriceId);
      setCalculatedData(res.data || res);
    } catch (error) {
      console.error("Loi tinh gia:", error);
    }
  }, []);

  const fetchCalculatedPriceByRank = useCallback(async (variantPriceId, rank) => {
    const res = await variantPricesApi.getCalculatedPrice(variantPriceId, { rank });
    return res.data || res;
  }, []);

  const fetchPriceHistory = useCallback(async (variantId, optionalValueId = null) => {
    setLoading(true);
    try {
      const res = await variantPricesApi.getAllByVariantId(variantId, optionalValueId);
      setPriceHistory(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Loi tai lich su gia:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const createPrice = async (payload) => {
    setLoading(true);
    try {
      const res = await variantPricesApi.create(payload);
      notify.success("Thiet lap gia thanh cong!");
      if (payload.variantId) {
        await fetchPriceHistory(payload.variantId, payload.optionalValueId ?? null);
      }
      return { success: true, data: res.data || res };
    } catch (error) {
      const msg = error.response?.data?.message || "Loi khi tao gia";
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const updatePrice = async (payload) => {
    setLoading(true);
    try {
      await variantPricesApi.update(payload);
      notify.success("Cap nhat gia thanh cong!");
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || "Loi cap nhat gia";
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const deletePrice = async (id, variantId, optionalValueId = null) => {
    if (!window.confirm("Ban co chac muon xoa cau hinh gia nay?")) return;

    setLoading(true);
    try {
      await variantPricesApi.delete(id);
      notify.success("Da xoa gia!");
      await fetchPriceHistory(variantId, optionalValueId);
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || "Xoa that bai";
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    priceConfig,
    calculatedData,
    priceHistory,
    setCalculatedData,
    fetchPriceConfig,
    fetchCalculatedPrice,
    fetchCalculatedPriceByRank,
    fetchPriceHistory,
    createPrice,
    updatePrice,
    deletePrice,
  };
};

export default useVariantPrices;
