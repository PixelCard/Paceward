import React, { useMemo, useState } from 'react';
import useAccounts from '../../../hooks/useAccounts';
import useRoles from '../../../hooks/useRoles';

const initialUserForm = {
  email: '',
  temporaryPassword: '',
  idRole: '',
  name: '',
  phoneNumber: '',
  addressLine1: '',
  addressLine2: '',
  birthDate: '',
  customerRank: ''
};

const ActionModal = ({ isOpen, onClose, onSubmit, title, isLocking }) => {
  const [reason, setReason] = useState('');
  const [date, setDate] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    onSubmit(reason, date);
    setReason('');
    setDate('');
  };

  return (
    <div className="fixed inset-0 z-[1300] flex items-center justify-center bg-black bg-opacity-50">
      <div className="p-6 bg-white rounded-lg shadow-xl w-96 animate-fade-in-up">
        <h3 className={`text-lg font-bold mb-4 ${isLocking ? 'text-red-600' : 'text-green-600'}`}>
          {title}
        </h3>

        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium text-gray-700">Lý do *</label>
          <textarea
            className="w-full p-2 border rounded outline-none focus:ring-2 focus:ring-blue-500"
            rows="3"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Nhập lý do thực hiện..."
          />
        </div>

        {isLocking && (
          <div className="mb-6">
            <label className="block mb-1 text-sm font-medium text-gray-700">Khóa đến ngày</label>
            <input
              type="datetime-local"
              className="w-full p-2 border rounded outline-none focus:ring-2 focus:ring-blue-500"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Hủy</button>
          <button
            onClick={handleSubmit}
            disabled={!reason}
            className={`px-4 py-2 text-white rounded ${isLocking ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'} disabled:opacity-50`}
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};

const UserFormModal = ({ isOpen, onClose, onSubmit, roles, form, setForm, isEditing }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1300] flex items-center justify-center p-4 bg-black/50">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h3 className="text-xl font-bold text-slate-900">{isEditing ? 'Cập nhật người dùng' : 'Thêm người dùng'}</h3>
            <p className="text-sm text-slate-500">Tài khoản local/email-password, không chỉnh provider link.</p>
          </div>
          <button onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">×</button>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
          <div>
            <label className="block mb-1 text-sm font-medium text-slate-700">Email</label>
            <input
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              className="w-full px-4 py-3 border rounded-xl border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {!isEditing && (
            <div>
              <label className="block mb-1 text-sm font-medium text-slate-700">Mật khẩu tạm</label>
              <input
                type="password"
                value={form.temporaryPassword}
                onChange={(e) => setForm((prev) => ({ ...prev, temporaryPassword: e.target.value }))}
                className="w-full px-4 py-3 border rounded-xl border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div>
            <label className="block mb-1 text-sm font-medium text-slate-700">Vai trò</label>
            <select
              value={form.idRole}
              onChange={(e) => setForm((prev) => ({ ...prev, idRole: e.target.value }))}
              className="w-full px-4 py-3 border rounded-xl border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Chọn vai trò</option>
              {(roles || []).map((role) => (
                <option key={role.idRole} value={role.idRole}>{role.tenRole}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-slate-700">Họ tên</label>
            <input
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-3 border rounded-xl border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-slate-700">Số điện thoại</label>
            <input
              value={form.phoneNumber}
              onChange={(e) => setForm((prev) => ({ ...prev, phoneNumber: e.target.value }))}
              className="w-full px-4 py-3 border rounded-xl border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-slate-700">Ngày sinh</label>
            <input
              type="date"
              value={form.birthDate}
              onChange={(e) => setForm((prev) => ({ ...prev, birthDate: e.target.value }))}
              className="w-full px-4 py-3 border rounded-xl border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-slate-700">Loại khách hàng</label>
            <select
              value={form.customerRank}
              onChange={(e) => setForm((prev) => ({ ...prev, customerRank: e.target.value }))}
              className="w-full px-4 py-3 border rounded-xl border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Không chọn</option>
              <option value="0">Standard</option>
              <option value="1">Silver</option>
              <option value="2">Gold</option>
              <option value="3">Diamond</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block mb-1 text-sm font-medium text-slate-700">Địa chỉ giao hàng 1</label>
            <input
              value={form.addressLine1}
              onChange={(e) => setForm((prev) => ({ ...prev, addressLine1: e.target.value }))}
              className="w-full px-4 py-3 border rounded-xl border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block mb-1 text-sm font-medium text-slate-700">Địa chỉ giao hàng 2</label>
            <input
              value={form.addressLine2}
              onChange={(e) => setForm((prev) => ({ ...prev, addressLine2: e.target.value }))}
              className="w-full px-4 py-3 border rounded-xl border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t border-slate-100">
          <button onClick={onClose} className="px-5 py-2.5 border rounded-xl border-slate-200 hover:bg-slate-50">Hủy</button>
          <button onClick={onSubmit} className="px-5 py-2.5 font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700">
            {isEditing ? 'Lưu thay đổi' : 'Tạo người dùng'}
          </button>
        </div>
      </div>
    </div>
  );
};

const AccountsPage = () => {
  const {
    accounts,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    selectedRole,
    setSelectedRole,
    lockAccount,
    unlockAccount,
    getAccountDetail,
    createAccount,
    updateAccount
  } = useAccounts();
  const { roles } = useRoles();

  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: '', accountId: null });
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState(null);
  const [userForm, setUserForm] = useState(initialUserForm);

  const roleTabs = useMemo(() => ([
    { id: 0, label: 'Tất cả' },
    ...(roles || []).map((role) => ({ id: role.idRole, label: role.tenRole }))
  ]), [roles]);

  const resetUserForm = () => {
    setUserForm(initialUserForm);
    setEditingAccountId(null);
  };

  const openLockModal = (id) => setModalConfig({ isOpen: true, type: 'LOCK', accountId: id });
  const openUnlockModal = (id) => setModalConfig({ isOpen: true, type: 'UNLOCK', accountId: id });

  const openCreateUserModal = () => {
    resetUserForm();
    setUserModalOpen(true);
  };

  const openEditUserModal = async (id) => {
    const detail = await getAccountDetail(id);
    setEditingAccountId(id);
    setUserForm({
      email: detail.email || '',
      temporaryPassword: '',
      idRole: String(detail.idRole || ''),
      name: detail.name || '',
      phoneNumber: detail.phoneNumber || '',
      addressLine1: detail.addressLine1 || '',
      addressLine2: detail.addressLine2 || '',
      birthDate: detail.birthDate ? String(detail.birthDate).slice(0, 10) : '',
      customerRank: detail.customerRank ?? ''
    });
    setUserModalOpen(true);
  };

  const handleModalSubmit = async (reason, date) => {
    if (modalConfig.type === 'LOCK') {
      await lockAccount(modalConfig.accountId, reason, date);
    } else {
      await unlockAccount(modalConfig.accountId, reason);
    }
    setModalConfig({ ...modalConfig, isOpen: false });
  };

  const handleSaveUser = async () => {
    const payload = {
      email: userForm.email,
      temporaryPassword: userForm.temporaryPassword,
      idRole: Number(userForm.idRole || 0),
      name: userForm.name,
      phoneNumber: userForm.phoneNumber || null,
      addressLine1: userForm.addressLine1 || null,
      addressLine2: userForm.addressLine2 || null,
      birthDate: userForm.birthDate || null,
      customerRank: userForm.customerRank === '' ? null : Number(userForm.customerRank)
    };

    const result = editingAccountId
      ? await updateAccount(editingAccountId, payload)
      : await createAccount(payload);

    if (result.success) {
      setUserModalOpen(false);
      resetUserForm();
      return;
    }

    alert(result.message || 'Không thể lưu tài khoản.');
  };

  if (isLoading) return <div className="p-10 text-center text-gray-500 animate-pulse">Đang tải danh sách tài khoản...</div>;
  if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý Tài khoản</h1>
          <p className="text-sm text-gray-500">Quản lý quyền truy cập, phương thức đăng nhập và trạng thái người dùng</p>
        </div>
        <button
          onClick={openCreateUserModal}
          className="px-5 py-3 font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700"
        >
          Thêm người dùng
        </button>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 p-4 bg-white border-b border-gray-100 shadow-sm rounded-t-xl md:flex-row">
        <div className="flex flex-wrap p-1 space-x-2 bg-gray-100 rounded-lg">
          {roleTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedRole(tab.id)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                selectedRole === tab.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <input
            type="text"
            className="w-full py-2 pl-10 pr-3 transition border rounded-lg outline-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500"
            placeholder="Tìm theo Email, Tên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="overflow-hidden bg-white border border-t-0 border-gray-200 shadow-sm rounded-b-xl">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Tài khoản</th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Vai trò</th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Đăng nhập</th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-center text-gray-500 uppercase">Trạng thái</th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-center text-gray-500 uppercase">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {accounts.map((acc) => (
              <tr key={acc.idAccount} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">#{acc.idAccount}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{acc.displayName || acc.email}</div>
                  <div className="text-sm text-gray-500">{acc.email}</div>
                  {acc.phoneNumber && <div className="text-xs text-gray-400">{acc.phoneNumber}</div>}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">{acc.tenRole || 'Customer'}</td>
                <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">
                  <div>{acc.loginProviders || 'Local'}</div>
                  <div className="text-xs text-gray-400">{acc.hasPassword ? 'Có mật khẩu local' : 'Chưa có mật khẩu local'}</div>
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap">
                  {acc.isLocked ? (
                    <span className="inline-flex px-2 text-xs font-semibold leading-5 text-red-800 bg-red-100 rounded-full">Đã khóa</span>
                  ) : (
                    <span className="inline-flex px-2 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full">Hoạt động</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-center whitespace-nowrap">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => openEditUserModal(acc.idAccount)}
                      className="px-3 py-1 font-bold text-blue-600 border border-blue-200 rounded hover:text-blue-900 hover:bg-blue-50"
                    >
                      Sửa
                    </button>
                    {acc.isLocked ? (
                      <button
                        onClick={() => openUnlockModal(acc.idAccount)}
                        className="px-3 py-1 font-bold text-green-600 border border-green-200 rounded hover:text-green-900 hover:bg-green-50"
                      >
                        Mở khóa
                      </button>
                    ) : (
                      <button
                        onClick={() => openLockModal(acc.idAccount)}
                        className="px-3 py-1 font-bold text-red-600 border border-red-200 rounded hover:text-red-900 hover:bg-red-50"
                      >
                        Khóa
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {accounts.length === 0 && (
          <div className="p-10 text-center text-gray-500">Không tìm thấy tài khoản nào.</div>
        )}
      </div>

      <ActionModal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        onSubmit={handleModalSubmit}
        title={modalConfig.type === 'LOCK' ? 'Khóa Tài Khoản' : 'Mở Khóa Tài Khoản'}
        isLocking={modalConfig.type === 'LOCK'}
      />

      <UserFormModal
        isOpen={userModalOpen}
        onClose={() => {
          setUserModalOpen(false);
          resetUserForm();
        }}
        onSubmit={handleSaveUser}
        roles={roles}
        form={userForm}
        setForm={setUserForm}
        isEditing={Boolean(editingAccountId)}
      />
    </div>
  );
};

export default AccountsPage;
