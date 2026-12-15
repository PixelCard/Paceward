import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/home/header';
import useRefreshToken from '../../../hooks/useRefreshToken';
import { useAuth } from '../../../Context/AuthProvider';
import customerApi from '../../../api/Customer/customerApi';
import { voucherApi } from '../../../api/Promotion/vouchers';

const STATUS_LABEL = {
  1: 'Chưa dùng',
  2: 'Đã dùng',
  3: 'Hết hạn'
};

const DISCOUNT_LABEL = {
  1: 'Giảm tiền',
  2: 'Giảm %'
};

export default function MyPromotions() {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const refresh = useRefreshToken();
  const [loyalty, setLoyalty] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [myVouchers, setMyVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getAccessToken = async () => auth?.accessToken || (await refresh())?.accessToken || '';
  const availablePoint = Number(loyalty?.availablePoint || 0);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const accessToken = await getAccessToken();
      const [loyaltyRes, campaignsRes, myVoucherRes] = await Promise.all([
        customerApi.getMyLoyalty(accessToken),
        voucherApi.getRedeemable(accessToken),
        voucherApi.getMyVouchers(accessToken)
      ]);

      setLoyalty(loyaltyRes?.data || null);
      setCampaigns(Array.isArray(campaignsRes?.data) ? campaignsRes.data : []);
      setMyVouchers(Array.isArray(myVoucherRes?.data) ? myVoucherRes.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tải ưu đãi của bạn.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRedeem = async (campaignId) => {
    try {
      const accessToken = await getAccessToken();
      await voucherApi.redeem(campaignId, accessToken);
      await fetchData();
    } catch (err) {
      alert(err?.response?.data?.message || 'Đổi voucher thất bại.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="w-full max-w-6xl px-6 py-10 mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800">Ưu đãi của tôi</h1>
            <p className="mt-2 text-sm text-slate-500">Đổi điểm khả dụng lấy voucher và dùng ở bước checkout.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/order')}
            className="px-4 py-2 text-sm font-semibold bg-white border rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            Về đơn hàng
          </button>
        </div>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="p-6 bg-white border shadow-sm rounded-3xl border-slate-100">
            <p className="text-sm font-semibold text-slate-500">Điểm xếp hạng</p>
            <p className="mt-2 text-3xl font-black text-slate-900">{Number(loyalty?.memberPoint || 0).toLocaleString('vi-VN')}</p>
          </div>
          <div className="p-6 bg-white border shadow-sm rounded-3xl border-slate-100">
            <p className="text-sm font-semibold text-slate-500">Điểm khả dụng để đổi voucher</p>
            <p className="mt-2 text-3xl font-black text-blue-600">{availablePoint.toLocaleString('vi-VN')}</p>
          </div>
        </section>

        {error && (
          <div className="p-4 text-red-700 border border-red-200 rounded-2xl bg-red-50">{error}</div>
        )}

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Đổi điểm lấy voucher</h2>
            <p className="text-sm text-slate-500">Các campaign đủ điều kiện theo hạng và điểm hiện tại của bạn.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(campaigns || []).map((campaign) => (
              <div key={campaign.voucherCampaignId} className="p-5 bg-white border shadow-sm rounded-3xl border-slate-100">
                {(() => {
                  const pointCost = Number(campaign.pointCost || 0);
                  const minimumOrderAmount = Number(campaign.minimumOrderAmount || 0);
                  const isEligible = availablePoint >= pointCost;
                  const missingPoint = Math.max(pointCost - availablePoint, 0);

                  return (
                    <>
                      <p className="text-lg font-bold text-slate-900">{campaign.name}</p>
                      <p className="mt-2 text-sm text-slate-500">{DISCOUNT_LABEL[campaign.discountType]}: {Number(campaign.discountValue).toLocaleString('vi-VN')}</p>
                      <p className="mt-1 text-sm text-slate-500">Tốn {pointCost.toLocaleString('vi-VN')} điểm</p>
                      <p className="mt-1 text-sm text-slate-500">Đơn tối thiểu {minimumOrderAmount.toLocaleString('vi-VN')}đ</p>
                      <p className={`mt-3 text-sm font-semibold ${isEligible ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {isEligible ? 'Bạn đã đủ điểm để đổi voucher này.' : `Bạn còn thiếu ${missingPoint.toLocaleString('vi-VN')} điểm để đổi voucher này.`}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRedeem(campaign.voucherCampaignId)}
                        disabled={loading || !isEligible}
                        className={`w-full px-4 py-2 mt-4 font-semibold rounded-xl disabled:cursor-not-allowed disabled:opacity-50 ${
                          isEligible ? 'text-white bg-blue-600 hover:bg-blue-700' : 'text-slate-700 bg-slate-200'
                        }`}
                      >
                        {isEligible ? 'Đổi ngay' : `Thiếu ${missingPoint.toLocaleString('vi-VN')} điểm`}
                      </button>
                    </>
                  );
                })()}
              </div>
            ))}
            {!loading && campaigns.length === 0 && (
              <div className="p-6 text-sm bg-white border border-dashed rounded-3xl border-slate-200 text-slate-500">
                Hiện chưa có voucher phù hợp để đổi.
              </div>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Voucher của tôi</h2>
            <p className="text-sm text-slate-500">Danh sách voucher đã đổi, có thể dùng khi checkout nếu còn hiệu lực.</p>
          </div>
          <div className="overflow-hidden bg-white border shadow-sm rounded-3xl border-slate-100">
            <table className="w-full text-left">
              <thead className="text-xs font-bold uppercase bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Campaign</th>
                  <th className="p-4">Mã voucher</th>
                  <th className="p-4">Giảm giá</th>
                  <th className="p-4">Hạn dùng</th>
                  <th className="p-4">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(myVouchers || []).map((voucher) => (
                  <tr key={voucher.customerVoucherId}>
                    <td className="p-4 font-semibold text-slate-800">{voucher.campaignName}</td>
                    <td className="p-4 text-sm text-slate-600">{voucher.code}</td>
                    <td className="p-4 text-sm text-slate-600">
                      {Number(voucher.discountType) === 2
                        ? `${Number(voucher.discountValue || 0)}%`
                        : `${Number(voucher.discountValue || 0).toLocaleString('vi-VN')}đ`}
                    </td>
                    <td className="p-4 text-sm text-slate-600">{new Date(voucher.expiredAtUtc).toLocaleString('vi-VN')}</td>
                    <td className="p-4 text-sm font-semibold text-slate-700">{STATUS_LABEL[voucher.status] || voucher.status}</td>
                  </tr>
                ))}
                {!loading && myVouchers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-6 text-sm text-center text-slate-500">Bạn chưa đổi voucher nào.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
