import { useState, useEffect, useCallback } from "react";
import {
  getAllProviders,
  createProvider,
  updateProvider,
  deleteProvider,
} from "../api/Provider/provider";
import notify from "../utils/notify";

export default function useProvider() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllProviders();
      setProviders(data);
      setError(null);
    } catch (err) {
      setError(err.message || "L?i khi t?i danh s?ch nh? cung c?p");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const handleCreate = async (inputData) => {
    setLoading(true);
    try {
      const created = await createProvider(inputData);
      setProviders((prev) => [...prev, created]);
      setError(null);
      notify.success("T?o nh? cung c?p th?nh c?ng!");
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "T?o nh? cung c?p th?t b?i.";
      setError(msg);
      notify.failed(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id, inputData) => {
    setLoading(true);
    try {
      const updated = await updateProvider(id, inputData);
      setProviders((prev) => prev.map((p) => (p.providerID === id ? updated : p)));
      setError(null);
      notify.success("C?p nh?t nh? cung c?p th?nh c?ng!");
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "C?p nh?t nh? cung c?p th?t b?i.";
      setError(msg);
      notify.failed(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      await deleteProvider(id);
      setProviders((prev) => prev.filter((p) => p.providerID !== id));
      setError(null);
      notify.success("X?a nh? cung c?p th?nh c?ng!");
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "X?a nh? cung c?p th?t b?i.";
      setError(msg);
      notify.failed(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    providers,
    loading,
    error,
    createProvider: handleCreate,
    updateProvider: handleUpdate,
    deleteProvider: handleDelete,
    refresh: fetchProviders,
  };
}
