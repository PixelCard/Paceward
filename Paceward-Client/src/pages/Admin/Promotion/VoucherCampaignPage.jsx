import React, { useEffect, useState } from 'react';
import { voucherApi } from '../../../api/Promotion/vouchers';
import { useAuth } from '../../../Context/AuthProvider';
import useRefreshToken from '../../../hooks/useRefreshToken';

const initialForm = {
  name: '',
  codePrefix: '',
  discountType: 1,
  discountValue: '',
  minimumOrderAmount: '',
  pointCost: '',
  totalQuantity: '',
  startAtUtc: '',
  endAtUtc: '',
  minimumRank: '',
  isActive: true
};

export default function VoucherCampaignPage() {
  const { auth } = useAuth();
  const refresh = useRefreshToken();
  const [campaigns, setCampaigns] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getAccessToken = async () => auth?.accessToken || (await refresh())?.accessToken || '';

  const fetchCampaigns = async () => {
    setLoading(true);
    setError('');
    try {
      const accessToken = await getAccessToken();
      const res = await voucherApi.getCampaigns(accessToken);
      setCampaigns(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tải voucher campaigns.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const accessToken = await getAccessToken();
      const payload = {
        ...form,
        discountType: Number(form.discountType),
        discountValue: Number(form.discountValue),
        minimumOrderAmount: Number(form.minimumOrderAmount || 0),
        pointCost: Number(form.pointCost),
        totalQuantity: Number(form.totalQuantity),
        minimumRank: form.minimumRank === '' ? null : Number(form.minimumRank),
        startAtUtc: new Date(form.startAtUtc).toISOString(),
        endAtUtc: new Date(form.endAtUtc).toISOString()
      };

      if (editingId) {
        await voucherApi.updateCampaign(editingId, payload, accessToken);
      } else {
        await voucherApi.createCampaign(payload, accessToken);
      }

      resetForm();
      await fetchCampaigns();
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể lưu voucher campaign.');
    }
  };

  const startEdit = (campaign) => {
    setEditingId(campaign.voucherCampaignId);
    setForm({
      name: campaign.name || '',
      codePrefix: campaign.codePrefix || '',
      discountType: campaign.discountType || 1,
      discountValue: campaign.discountValue || '',
      minimumOrderAmount: campaign.minimumOrderAmount || '',
      pointCost: campaign.pointCost || '',
      totalQuantity: campaign.totalQuantity || '',
      startAtUtc: campaign.startAtUtc ? new Date(campaign.startAtUtc).toISOString().slice(0, 16) : '',
      endAtUtc: campaign.endAtUtc ? new Date(campaign.endAtUtc).toISOString().slice(0, 16) : '',
      minimumRank: campaign.minimumRank ?? '',
      isActive: Boolean(campaign.isActive)
    });
  };

  return (
    <div className="p-6 space-y-6">
      <section className="p-6 bg-white border shadow-sm rounded-2xl border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Voucher Campaign</h2>
            <p className="mt-1 text-sm text-slate-500">Tạo campaign đổi điểm thành voucher cho thành viên.</p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-sm font-semibold bg-white border rounded-lg border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Hủy sửa
            </button>
          )}
        </div>

        {error && (
          <div className="p-3 mb-4 text-sm text-red-700 border border-red-200 rounded-lg bg-red-50">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Tên campaign" className="px-3 py-2 border rounded-lg border-slate-300" />
          <input value={form.codePrefix} onChange={(e) => setForm((p) => ({ ...p, codePrefix: e.target.value }))} placeholder="Tiền tố mã" className="px-3 py-2 border rounded-lg border-slate-300" />
          <select value={form.discountType} onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value }))} className="px-3 py-2 border rounded-lg border-slate-300">
            <option value={1}>Giảm tiền</option>
            <option value={2}>Giảm %</option>
          </select>
          <input value={form.discountValue} onChange={(e) => setForm((p) => ({ ...p, discountValue: e.target.value }))} placeholder="Giá trị giảm" className="px-3 py-2 border rounded-lg border-slate-300" />
          <input value={form.minimumOrderAmount} onChange={(e) => setForm((p) => ({ ...p, minimumOrderAmount: e.target.value }))} placeholder="Đơn tối thiểu" className="px-3 py-2 border rounded-lg border-slate-300" />
          <input value={form.pointCost} onChange={(e) => setForm((p) => ({ ...p, pointCost: e.target.value }))} placeholder="Điểm cần đổi" className="px-3 py-2 border rounded-lg border-slate-300" />
          <input value={form.totalQuantity} onChange={(e) => setForm((p) => ({ ...p, totalQuantity: e.target.value }))} placeholder="Tổng số lượng" className="px-3 py-2 border rounded-lg border-slate-300" />
          <input type="datetime-local" value={form.startAtUtc} onChange={(e) => setForm((p) => ({ ...p, startAtUtc: e.target.value }))} className="px-3 py-2 border rounded-lg border-slate-300" />
          <input type="datetime-local" value={form.endAtUtc} onChange={(e) => setForm((p) => ({ ...p, endAtUtc: e.target.value }))} className="px-3 py-2 border rounded-lg border-slate-300" />
          <select value={form.minimumRank} onChange={(e) => setForm((p) => ({ ...p, minimumRank: e.target.value }))} className="px-3 py-2 border rounded-lg border-slate-300">
            <option value="">Không yêu cầu hạng</option>
            <option value={0}>Standard</option>
            <option value={1}>Silver</option>
            <option value={2}>Gold</option>
            <option value={3}>Diamond</option>
          </select>
          <label className="flex items-center gap-2 px-3 py-2 border rounded-lg border-slate-300">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))} />
            <span className="text-sm font-medium text-slate-700">Đang hoạt động</span>
          </label>
          <button type="submit" className="px-4 py-2 font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800">
            {editingId ? 'Cập nhật campaign' : 'Tạo campaign'}
          </button>
        </form>
      </section>

      <section className="overflow-hidden bg-white border shadow-sm rounded-2xl border-slate-200">
        <table className="w-full text-left">
          <thead className="text-xs font-bold uppercase bg-slate-50 text-slate-500">
            <tr>
              <th className="p-4">Tên</th>
              <th className="p-4">Mã</th>
              <th className="p-4">Điểm đổi</th>
              <th className="p-4">Đã đổi</th>
              <th className="p-4">Hiệu lực</th>
              <th className="p-4">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {campaigns.map((campaign) => (
              <tr key={campaign.voucherCampaignId}>
                <td className="p-4 font-semibold text-slate-800">{campaign.name}</td>
                <td className="p-4 text-sm text-slate-600">{campaign.codePrefix}</td>
                <td className="p-4 text-sm text-slate-600">{Number(campaign.pointCost || 0).toLocaleString('vi-VN')}</td>
                <td className="p-4 text-sm text-slate-600">{campaign.redeemedQuantity}/{campaign.totalQuantity}</td>
                <td className="p-4 text-sm text-slate-600">{campaign.isActive ? 'Active' : 'Inactive'}</td>
                <td className="p-4">
                  <button type="button" onClick={() => startEdit(campaign)} className="text-sm font-semibold text-blue-600 hover:underline">
                    Sửa
                  </button>
                </td>
              </tr>
            ))}
            {!loading && campaigns.length === 0 && (
              <tr>
                <td colSpan="6" className="p-6 text-sm text-center text-slate-500">Chưa có voucher campaign nào.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
