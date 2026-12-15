import { useState, useCallback } from "react";
import {
  getImagesByVariantId,
  createVariantImage,
  deleteVariantImage,
  getSharedImagesByOptionValue,
  createSharedVariantImage,
  deleteSharedVariantImage,
} from "../api/Product/variantImages";
import notify from "../utils/notify";

const useVariantImages = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchImages = useCallback(async (variantId) => {
    setLoading(true);
    try {
      const data = await getImagesByVariantId(variantId);
      setImages(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Khong the tai danh sach anh.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSharedImagesByOptionValue = useCallback(async (variantId, optionalValueId) => {
    setLoading(true);
    try {
      const data = await getSharedImagesByOptionValue({ variantId, optionalValueId });
      setImages(data);
      setError(null);
      return data;
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.message || "Khong the tai thu vien anh dung chung theo mau.";
      setError(msg);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadImage = async (payload) => {
    setLoading(true);
    try {
      await createVariantImage(payload);
      await fetchImages(payload.variantId);
      notify.success("Tai anh thanh cong!");
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Loi khi upload anh.";
      setError(msg);
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const removeImage = async (id) => {
    if (!window.confirm("Ban co chac chan muon xoa anh nay?")) return;

    setLoading(true);
    try {
      await deleteVariantImage(id);
      setImages((prev) => prev.filter((img) => img.id !== id));
      notify.success("Xoa anh thanh cong!");
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Loi khi xoa anh.";
      setError(msg);
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const uploadSharedImage = async (payload) => {
    setLoading(true);
    try {
      const result = await createSharedVariantImage(payload);
      await fetchSharedImagesByOptionValue(payload.variantId, payload.optionalValueId);
      const createdCount = Number(result?.createdCount ?? result?.CreatedCount ?? 0);
      const skippedCount = Number(result?.skippedCount ?? result?.SkippedCount ?? 0);
      notify.success(
        `Tai anh dung chung thanh cong (${createdCount} tao moi, ${skippedCount} bo qua).`
      );
      return { success: true, data: result };
    } catch (err) {
      const msg = err?.response?.data?.message || "Loi khi tai anh dung chung.";
      setError(msg);
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const removeSharedImage = async (id, context) => {
    if (!window.confirm("Ban co chac chan muon xoa anh nay tren TOAN BO bien the cua mau nay?")) return;

    setLoading(true);
    try {
      const result = await deleteSharedVariantImage(id);
      const deletedCount = Number(result?.deletedCount ?? result?.DeletedCount ?? 0);
      await fetchSharedImagesByOptionValue(context.variantId, context.optionalValueId);
      notify.success(`Xoa anh dung chung thanh cong (${deletedCount} ban ghi).`);
      return { success: true, data: result };
    } catch (err) {
      const msg = err?.response?.data?.message || "Loi khi xoa anh dung chung.";
      setError(msg);
      notify.failed(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  return {
    images,
    loading,
    error,
    fetchImages,
    fetchSharedImagesByOptionValue,
    uploadImage,
    removeImage,
    uploadSharedImage,
    removeSharedImage,
  };
};

export default useVariantImages;
