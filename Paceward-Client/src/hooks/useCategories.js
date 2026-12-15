import { useState, useEffect, useCallback } from "react";
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../api/Provider/categories";
import notify from "../utils/notify";

export default function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllCategories();
      setCategories(data);
      setError(null);
    } catch (err) {
      setError(err.message || "L?i khi t?i danh m?c");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleCreate = async (newCategory) => {
    setLoading(true);
    try {
      const created = await createCategory(newCategory);
      setCategories((prev) => [...prev, created]);
      setError(null);
      notify.success("T?o danh m?c th?nh c?ng!");
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "T?o danh m?c th?t b?i.";
      setError(msg);
      notify.failed(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id, updateData) => {
    setLoading(true);
    try {
      const updated = await updateCategory(id, updateData);
      setCategories((prev) => prev.map((c) => (c.categoryID === id ? updated : c)));
      setError(null);
      notify.success("C?p nh?t danh m?c th?nh c?ng!");
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "C?p nh?t danh m?c th?t b?i.";
      setError(msg);
      notify.failed(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, rowVersionBase64) => {
    setLoading(true);
    try {
      const deleteInput = {
        categoryID: id,
        rowVersionBase64,
      };

      await deleteCategory(id, deleteInput);
      setCategories((prev) => prev.filter((c) => c.categoryID !== id));
      setError(null);
      notify.success("X?a danh m?c th?nh c?ng!");
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "X?a danh m?c th?t b?i.";
      setError(msg);
      notify.failed(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    categories,
    loading,
    error,
    createCategory: handleCreate,
    updateCategory: handleUpdate,
    deleteCategory: handleDelete,
    refresh: fetchCategories,
  };
}
