import React, { useMemo, useState } from "react";
import useProvider from "../../../hooks/useProvider";
import { IconButton } from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Warning as WarningIcon,
  Save as SaveIcon,
  Business as BusinessIcon,
} from "@mui/icons-material";

export default function ProviderManagement() {
  const {
    providers,
    loading,
    error: apiError,
    createProvider,
    updateProvider,
    deleteProvider,
  } = useProvider();

  const [form, setForm] = useState({ id: null, providerName: "" });
  const [query, setQuery] = useState("");
  const [uiError, setUiError] = useState("");
  const normalizeName = (value) => value.trim().replace(/\s+/g, " ").toLowerCase();

  const stats = useMemo(() => {
    const total = providers.length;
    const filled = providers.filter((p) => (p.providerName || "").trim().length > 0).length;
    const empty = total - filled;
    return { total, filled, empty };
  }, [providers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return providers;
    return providers.filter((p) => (p.providerName || "").toLowerCase().includes(q));
  }, [providers, query]);

  const resetForm = () => {
    setForm({ id: null, providerName: "" });
    setUiError("");
  };

  const handleEdit = (item) => {
    setForm({ id: item.providerID, providerName: item.providerName || "" });
    setUiError("");
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm("Ban co chac chan muon xoa nha cung cap nay khong?")) return;

    const ok = await deleteProvider(id);
    if (ok) {
      if (form.id === id) resetForm();
    } else {
      setUiError("Xoa that bai.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUiError("");

    if (!form.providerName.trim()) {
      setUiError("Ten nha cung cap la bat buoc.");
      return;
    }

    const sanitizedProviderName = form.providerName.trim().replace(/\s+/g, " ");
    const normalizedInput = normalizeName(form.providerName);
    const isDuplicatedName = providers.some(
      (provider) =>
        provider.providerID !== form.id &&
        normalizeName(provider.providerName || "") === normalizedInput
    );

    if (isDuplicatedName) {
      setUiError("Ten nha cung cap da ton tai.");
      return;
    }

    const payload = { providerName: sanitizedProviderName };
    let ok = false;

    if (form.id) {
      ok = await updateProvider(form.id, payload);
    } else {
      ok = await createProvider(payload);
    }

    if (ok) resetForm();
    if (!ok) setUiError("Thao tac that bai.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-slate-50 px-4 py-6 md:px-6 xl:px-8">
      {loading && <div className="fixed top-0 left-0 w-full h-1 bg-indigo-500 animate-pulse z-50" />}

      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
              Provider Management
            </p>
            <h1 className="text-2xl font-bold text-slate-900">Quan ly Nha Cung Cap</h1>
            <p className="text-sm text-slate-600">Thiet lap va quan ly doi tac cung ung.</p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Tim ten nha cung cap..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-64 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 shadow-sm"
            />
            <button
              onClick={resetForm}
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition shadow-sm flex items-center gap-2"
            >
              <AddIcon fontSize="small" />
              + Tao moi
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-4 shadow-sm">
            <p className="text-sm text-slate-600">Tong so Providers</p>
            <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-4 shadow-sm">
            <p className="text-sm text-slate-600">Ten hop le</p>
            <p className="text-3xl font-bold text-slate-900">{stats.filled}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm">
            <p className="text-sm text-slate-600">Ten trong</p>
            <p className="text-3xl font-bold text-slate-900">{stats.empty}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-4 2xl:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden sticky top-6">
              <div className="px-5 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <BusinessIcon className="text-indigo-600" fontSize="small" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {form.id ? "Cap nhat Provider" : "Them Provider moi"}
                    </h2>
                    <p className="text-xs text-gray-500">Nhap thong tin ben duoi</p>
                  </div>
                </div>
              </div>

              {(uiError || apiError) && (
                <div className="mx-5 mt-4 rounded-md bg-red-50 p-3 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <WarningIcon fontSize="small" />
                  <span>{uiError || apiError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ten nha cung cap
                  </label>
                  <input
                    value={form.providerName}
                    onChange={(e) => setForm((f) => ({ ...f, providerName: e.target.value }))}
                    placeholder="VD: Nike Distributor..."
                    disabled={loading}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 disabled:bg-gray-100"
                  />
                </div>

                <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
                  {form.id && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                    >
                      Huy
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none transition-colors shadow-sm disabled:opacity-50"
                  >
                    <SaveIcon fontSize="small" className="mr-2" />
                    {loading ? "Dang luu..." : form.id ? "Luu thay doi" : "Luu Provider"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="xl:col-span-8 2xl:col-span-9">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden min-h-[520px]">
              <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Danh sach Providers</h3>
                  <p className="text-sm text-gray-500">Tong cong {filtered.length} nha cung cap</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Ten nha cung cap</th>
                      <th className="px-4 py-3 text-right">Hanh dong</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {loading && providers.length === 0 && (
                      <tr>
                        <td colSpan="3" className="px-4 py-8 text-center text-indigo-500">
                          Dang tai du lieu...
                        </td>
                      </tr>
                    )}

                    {filtered.map((item) => (
                      <tr key={item.providerID} className="hover:bg-indigo-50/40 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-500">#{item.providerID}</td>

                        <td className="px-4 py-3 font-semibold text-gray-800">
                          <div className="flex items-center gap-2">
                            <BusinessIcon fontSize="small" className="text-indigo-500" />
                            {item.providerName}
                          </div>
                        </td>

                        <td className="px-4 py-3 text-right space-x-2">
                          <IconButton size="small" onClick={() => handleEdit(item)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleDeleteClick(item.providerID)}>
                            <DeleteIcon fontSize="small" color="error" />
                          </IconButton>
                        </td>
                      </tr>
                    ))}

                    {!loading && filtered.length === 0 && (
                      <tr>
                        <td colSpan="3" className="px-4 py-12 text-center text-slate-500">
                          Khong tim thay nha cung cap nao.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
