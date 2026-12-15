import { useState, useCallback } from "react";
import productVariantsApi from "../api/Product/productVariants";
import notify from "../utils/notify";

const useProductVariants = () => {
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchVariants = useCallback(async (productId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productVariantsApi.getAll(productId);
      setVariants(response.data);
    } catch (err) {
      console.error("Loi khi tai danh sach variant:", err);
      setError(err.response?.data?.message || "Khong the tai du lieu.");
    } finally {
      setLoading(false);
    }
  }, []);

  const createVariant = async (data) => {
    setLoading(true);
    try {
      await productVariantsApi.create(data);
      await fetchVariants(data.productId);
      notify.success("Them bien the thanh cong!");
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Tao that bai";
      setError(msg);
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const createVariantsBulk = async (items, productId) => {
    if (!Array.isArray(items) || items.length === 0) {
      return { success: false, created: 0, failed: [], message: "Khong co bien the de tao." };
    }

    setLoading(true);
    setError(null);

    const failed = [];
    let created = 0;

    try {
      for (const item of items) {
        try {
          await productVariantsApi.create(item);
          created += 1;
        } catch (err) {
          failed.push({
            item,
            message: err.response?.data?.message || "Tao bien the that bai",
          });
        }
      }

      await fetchVariants(productId);

      const success = failed.length === 0;
      if (!success) {
        const msg = `Da tao ${created}/${items.length} bien the. Mot so bien the bi loi.`;
        setError(msg);
        notify.failed(msg);
      } else {
        notify.success(`Da tao thanh cong ${created} bien the.`);
      }

      return { success, created, failed };
    } catch (err) {
      const msg = err.response?.data?.message || "Khong the tao bien the hang loat.";
      setError(msg);
      notify.failed(msg);
      return { success: false, created, failed, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const updateVariant = async (id, data) => {
    setLoading(true);
    try {
      await productVariantsApi.update(id, data);
      await fetchVariants(data.productId);
      notify.success("Cap nhat bien the thanh cong!");
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Cap nhat that bai";
      setError(msg);
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const deleteVariant = async (id, currentProductId) => {
    if (!window.confirm("Ban co chac chan muon xoa bien the nay?")) return;

    setLoading(true);
    try {
      await productVariantsApi.delete(id);
      await fetchVariants(currentProductId);
      notify.success("Xoa bien the thanh cong!");
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Xoa that bai";
      setError(msg);
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  return {
    variants,
    loading,
    error,
    fetchVariants,
    createVariant,
    createVariantsBulk,
    updateVariant,
    deleteVariant,
  };
};

export default useProductVariants;
