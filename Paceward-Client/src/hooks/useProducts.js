import { useState, useEffect, useCallback } from "react";
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductPermanent,
} from "../api/Product/products";
import notify from "../utils/notify";

const HOOK_DEBUG = import.meta.env.DEV;

const unwrapRows = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.value)) return payload.value;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
};

export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllProducts();
      const rows = unwrapRows(data);
      setProducts(rows);
      if (HOOK_DEBUG) {
        console.log("[useProducts] fetched", {
          rows: rows.length,
          wrappedByValue: Array.isArray(data?.value),
          sample: rows[0] || null,
        });
      }
      setError(null);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "L?i khi t?i danh s?ch");
      if (HOOK_DEBUG) {
        console.error("[useProducts] fetch failed", {
          message: err?.message,
          status: err?.response?.status,
          url: err?.config?.url,
          data: err?.response?.data,
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleCreate = async (newProduct) => {
    setLoading(true);
    try {
      const created = await createProduct(newProduct);
      setProducts((prev) => [...prev, created]);
      setError(null);
      notify.success("T?o s?n ph?m th?nh c?ng!");
      return true;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "T?o s?n ph?m th?t b?i.";
      setError(msg);
      notify.failed(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (product) => {
    setLoading(true);
    try {
      const updated = await updateProduct(product.productID, {
        ...product,
        rowVersionBase64: product.rowVersionBase64,
      });

      setProducts((prev) =>
        prev.map((p) => (p.productID === product.productID ? updated : p))
      );
      setError(null);
      notify.success("C?p nh?t s?n ph?m th?nh c?ng!");
      return true;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "C?p nh?t s?n ph?m th?t b?i.";
      setError(msg);
      notify.failed(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Soft delete: mark inactive in backend, remove from current UI list.
  const handleDelete = async (id, rowVersionBase64) => {
    setLoading(true);
    try {
      const deleteInput = {
        productID: id,
        rowVersionBase64,
      };

      await deleteProduct(id, deleteInput);
      setProducts((prev) => prev.filter((p) => p.productID !== id));
      setError(null);
      notify.success("X?a s?n ph?m th?nh c?ng!");
      return true;
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "X?a s?n ph?m th?t b?i.";
      setError(msg);
      notify.failed(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Hard delete: remove permanently from DB.
  const handlePermanentDelete = async (id, rowVersionBase64 = null) => {
    setLoading(true);
    try {
      const deleteInput = {
        productID: id,
        rowVersionBase64,
      };

      await deleteProductPermanent(id, deleteInput);
      setProducts((prev) => prev.filter((p) => p.productID !== id));
      setError(null);
      return true;
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    products,
    loading,
    error,
    createProduct: handleCreate,
    updateProduct: handleUpdate,
    deleteProduct: handleDelete,
    deleteProductPermanent: handlePermanentDelete,
    refresh: fetchProducts,
  };
}
