import React, { useMemo, useState, useEffect } from "react";
import useCategories from "../../../hooks/useCategories";

export default function CategoryPage() {
  const {
    categories,
    loading,
    error: apiError,
    createCategory,
    updateCategory,
    deleteCategory,
    refresh,
  } = useCategories();

  const [form, setForm] = useState({ id: null, name: "" });
  const [query, setQuery] = useState("");
  const [uiError, setUiError] = useState("");
  const normalizeName = (value) => value.trim().replace(/\s+/g, " ").toLowerCase();

  useEffect(() => {
    refresh();
  }, [refresh]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => (c.name || "").toLowerCase().includes(q));
  }, [categories, query]);

  const resetForm = () => {
    setForm({ id: null, name: "" });
    setUiError("");
  };

  const handleEdit = (cat) => {
    setForm({ id: cat.id, name: cat.name || "" });
    setUiError("");
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm("Ban co chac chan muon xoa Danh muc nay khong?")) return;

    const ok = await deleteCategory(id);
    if (ok) {
      if (form.id === id) resetForm();
    } else {
      setUiError("Xoa that bai.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUiError("");

    if (!form.name.trim()) {
      setUiError("Ten danh muc la bat buoc.");
      return;
    }

    const sanitizedCategoryName = form.name.trim().replace(/\s+/g, " ");
    const normalizedInput = normalizeName(form.name);
    const isDuplicatedName = categories.some(
      (category) => category.id !== form.id && normalizeName(category.name || "") === normalizedInput
    );

    if (isDuplicatedName) {
      setUiError("Ten danh muc da ton tai.");
      return;
    }

    const payload = { name: sanitizedCategoryName };
    let ok = false;

    if (form.id) {
      ok = await updateCategory(form.id, payload);
    } else {
      ok = await createCategory(payload);
    }

    if (ok) resetForm();
    if (!ok && !uiError) setUiError("Thao tac that bai.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-slate-50 px-4 py-6 md:px-6 xl:px-8">
      {loading && (
        <div className="fixed top-0 left-0 w-full h-1 bg-indigo-500 animate-pulse z-50" />
      )}

      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
              Catalog Management
            </p>
            <h1 className="text-2xl font-bold text-slate-900">Quan ly Danh muc</h1>
            <p className="text-sm text-slate-600">Thiet lap cac danh muc san pham.</p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Tim ten danh muc..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-64 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 shadow-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-4 2xl:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden sticky top-6">
              <div className="px-5 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <span className="text-indigo-600 text-lg">--</span>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {form.id ? "Cap nhat Danh muc" : "Them Danh muc moi"}
                    </h2>
                    <p className="text-xs text-gray-500">Nhap thong tin ben duoi</p>
                  </div>
                </div>
              </div>

              {(uiError || apiError) && (
                <div className="mx-5 mt-4 rounded-md bg-red-50 p-3 border border-red-200 text-red-700 text-sm">
                  {uiError || apiError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ten danh muc
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="VD: Sneakers..."
                    disabled={loading}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 disabled:bg-gray-100"
                  />
                </div>

                <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
                  {form.id && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none transition-colors"
                    >
                      Huy
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-sm disabled:opacity-50"
                  >
                    {loading ? "Dang luu..." : form.id ? "Luu thay doi" : "Luu Danh muc"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="xl:col-span-8 2xl:col-span-9">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden min-h-[520px]">
              <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Danh sach Danh muc</h3>
                  <p className="text-sm text-gray-500">Tong cong {filtered.length} danh muc</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Ten danh muc</th>
                      <th className="px-4 py-3 text-right">Hanh dong</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {loading && categories.length === 0 && (
                      <tr>
                        <td colSpan="3" className="px-4 py-8 text-center text-indigo-500">
                          Dang tai du lieu...
                        </td>
                      </tr>
                    )}

                    {filtered.map((cat) => (
                      <tr key={cat.id} className="hover:bg-indigo-50/40 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-500">#{cat.id}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                            {cat.name}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            onClick={() => handleEdit(cat)}
                            className="inline-flex items-center px-3 py-1.5 rounded-lg border border-indigo-200 text-indigo-700 text-xs font-semibold hover:bg-indigo-50 transition"
                          >
                            Sua
                          </button>
                          <button
                            onClick={() => handleDeleteClick(cat.id)}
                            className="inline-flex items-center px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition"
                          >
                            Xoa
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!loading && filtered.length === 0 && (
                      <tr>
                        <td colSpan="3" className="px-4 py-12 text-center text-slate-500">
                          <div className="flex flex-col items-center">
                            <span className="text-4xl mb-2">---</span>
                            <p>Khong tim thay Danh muc nao.</p>
                          </div>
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
