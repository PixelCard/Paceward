import React, { useMemo, useState } from "react";
import useRoles from "../../../hooks/useRoles";
export default function RolesPage() {
  // 1. Lấy data và hàm từ Hook
  const { roles, loading, error: apiError, createRole, updateRole, deleteRole } = useRoles();

  // 2. State quản lý Form và UI local
  const [form, setForm] = useState({ id: null, tenRole: "" });
  const [query, setQuery] = useState("");
  const [uiError, setUiError] = useState("");     // Lỗi validate form
  const [uiMessage, setUiMessage] = useState(""); // Thông báo thành công

  // 3. Tính toán Stats (Dựa trên data thật)
  const stats = useMemo(() => {
    const total = roles.length;
    // Giả lập logic: Role có tên chứa "Admin"
    const adminRoles = roles.filter(r => r.tenRole?.toLowerCase().includes("admin")).length;
    // Giả lập logic: Các role còn lại
    const userRoles = total - adminRoles;
    return { total, adminRoles, userRoles };
  }, [roles]);

  // 4. Filter tìm kiếm
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter((c) => c.tenRole?.toLowerCase().includes(q));
  }, [roles, query]);

  // --- ACTIONS ---
  const resetForm = () => {
    setForm({ id: null, tenRole: "" });
    setUiError("");
    setUiMessage("");
  };

  const handleEdit = (role) => {
    // Lưu ý: check xem API trả về id hay idRole
    const roleId = role.id || role.idRole; 
    setForm({ id: roleId, tenRole: role.tenRole });
    setUiError("");
    setUiMessage("");
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa Role này không?")) {
      const result = await deleteRole(id);
      if (result.success) {
        setUiMessage("Đã xóa Role thành công.");
        if (form.id === id) resetForm();
      } else {
        setUiError(result.message);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUiError("");
    setUiMessage("");

    if (!form.tenRole.trim()) {
      setUiError("Tên quyền (Role) là bắt buộc.");
      return;
    }

    const payload = { tenRole: form.tenRole.trim() };
    let result;

    if (form.id) {
      result = await updateRole(form.id, payload);
    } else {
      result = await createRole(payload);
    }

    if (result.success) {
      setUiMessage(result.message);
      resetForm(); // Reset form sau khi thành công
    } else {
      setUiError(result.message);
    }
  };

  return (
    // Thay đổi màu nền sang Indigo (Tím xanh)
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-slate-50 px-4 py-6 md:px-6 xl:px-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        
        {/* --- Header --- */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">System Access</p>
            <h1 className="text-2xl font-bold text-slate-900">Quản lý Phân Quyền</h1>
            <p className="text-sm text-slate-600">Thiết lập các nhóm quyền truy cập hệ thống.</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Tìm tên role..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-64 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 shadow-sm"
            />
            <button
              onClick={resetForm}
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition shadow-sm"
            >
              + Tạo mới
            </button>
          </div>
        </div>

        {/* --- Stats Cards --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-4 shadow-sm">
            <p className="text-sm text-slate-600">Tổng số Roles</p>
            <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-4 shadow-sm">
            <p className="text-sm text-slate-600">Nhóm Admin</p>
            <p className="text-3xl font-bold text-slate-900">{stats.adminRoles}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm">
            <p className="text-sm text-slate-600">Nhóm Người dùng</p>
            <p className="text-3xl font-bold text-slate-900">{stats.userRoles}</p>
          </div>
        </div>

        {/* --- Main Content Grid --- */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          
          {/* --- Cột Trái: Form --- */}
          <div className="xl:col-span-4 2xl:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden sticky top-6">
              
              {/* Form Header */}
              <div className="px-5 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    {/* Icon User Shield */}
                    <span className="text-indigo-600 text-lg">🛡️</span>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {form.id ? "Cập nhật Role" : "Thêm Role mới"}
                    </h2>
                    <p className="text-xs text-gray-500">Nhập thông tin bên dưới</p>
                  </div>
                </div>
              </div>

              {/* Thông báo lỗi/thành công */}
              {(uiError || apiError) && (
                <div className="mx-5 mt-4 rounded-md bg-red-50 p-3 border border-red-200 text-red-700 text-sm">
                  {uiError || apiError}
                </div>
              )}
              {uiMessage && (
                <div className="mx-5 mt-4 rounded-md bg-emerald-50 p-3 border border-emerald-200 text-emerald-700 text-sm">
                  {uiMessage}
                </div>
              )}

              {/* Form Body */}
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tên Role</label>
                  <div className="relative">
                    <input
                      value={form.tenRole}
                      onChange={(e) => setForm((f) => ({ ...f, tenRole: e.target.value }))}
                      placeholder="VD: Staff..."
                      disabled={loading}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
                  {form.id && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none transition-colors"
                    >
                      Hủy
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-sm disabled:opacity-50"
                  >
                    {loading ? "Đang lưu..." : (form.id ? "Lưu thay đổi" : "Lưu Role")}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* --- Cột Phải: Table --- */}
          <div className="xl:col-span-8 2xl:col-span-9">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden min-h-[520px]">
              <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Danh sách Roles</h3>
                  <p className="text-sm text-gray-500">Tổng cộng {filtered.length} nhóm quyền</p>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Tên Role</th>
                      <th className="px-4 py-3 text-right">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {loading && roles.length === 0 && (
                        <tr><td colSpan="3" className="px-4 py-8 text-center text-indigo-500">⏳ Đang tải dữ liệu...</td></tr>
                    )}
                    
                    {filtered.map((role) => {
                      const id = role.id || role.idRole; // Xử lý tùy theo API trả về
                      return (
                        <tr key={id} className="hover:bg-indigo-50/40 transition-colors">
                          <td className="px-4 py-3 font-medium text-slate-500">#{id}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                              {role.tenRole}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-2">
                            <button
                              onClick={() => handleEdit(role)}
                              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-indigo-200 text-indigo-700 text-xs font-semibold hover:bg-indigo-50 transition"
                            >
                              Sửa
                            </button>
                            <button
                              onClick={() => handleDeleteClick(id)}
                              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition"
                            >
                              Xóa
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {!loading && filtered.length === 0 && (
                      <tr>
                        <td colSpan="3" className="px-4 py-12 text-center text-slate-500">
                          <div className="flex flex-col items-center">
                            <span className="text-4xl mb-2">📭</span>
                            <p>Không tìm thấy Role nào.</p>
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
