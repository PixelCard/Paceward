import React from 'react';
import Header from '../../../components/home/header';
import Footer from '../../../components/home/Footer';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../../Context/AuthProvider';
import useRefreshToken from '../../../hooks/useRefreshToken';
import customerApi from '../../../api/Customer/customerApi';

// Icon imports (mô phỏng style dashboard)
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import HomeIcon from '@mui/icons-material/Home';

const initialForm = {
  name: '',
  phone: '',
  address: ''
};

const getUserIdFromToken = (token) => {
  try {
    const payloadPart = String(token || '').split('.')[1];
    if (!payloadPart) return 0;
    const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - normalized.length % 4) % 4), '=');
    const payload = JSON.parse(atob(padded));
    const rawId =
      payload?.nameid ||
      payload?.sub ||
      payload?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
    const parsed = Number(rawId);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
};

const isTokenExpiringSoon = (token, thresholdSeconds = 60) => {
  try {
    const payloadPart = String(token || '').split('.')[1];
    if (!payloadPart) return true;
    const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded));
    const exp = Number(payload?.exp);
    if (!Number.isFinite(exp)) return true;
    const now = Math.floor(Date.now() / 1000);
    return exp <= (now + thresholdSeconds);
  } catch {
    return true;
  }
};

export default function CustomerInfo() {
  const { auth } = useAuth();
  const refresh = useRefreshToken();

  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState('');
  const [form, setForm] = React.useState(initialForm);
  const [originalData, setOriginalData] = React.useState(null);

  const getAccessToken = React.useCallback(async () => {
    if (auth?.accessToken && !isTokenExpiringSoon(auth.accessToken)) {
      return auth.accessToken;
    }
    return (await refresh())?.accessToken || '';
  }, [auth?.accessToken, refresh]);

  React.useEffect(() => {
    let isMounted = true;

    const fetchInfo = async () => {
      setLoading(true);
      setError('');
      try {
        const accessToken = await getAccessToken();
        if (!accessToken) throw new Error('Không tìm thấy token đăng nhập.');

        const accountId = Number(auth?.accountId);
        const userId = Number.isInteger(accountId) && accountId > 0
          ? accountId
          : getUserIdFromToken(accessToken);

        if (!userId) throw new Error('Không xác định được ID người dùng.');

        const res = await customerApi.getByUserId(userId, accessToken);
        const payload = res?.data;
        const data = Array.isArray(payload) ? payload[0] : payload;

        if (!isMounted) return;
        const fetchedData = {
          name: data?.name || '',
          phone: data?.sdt || '',
          address: data?.address || ''
        };
        setForm(fetchedData);
        setOriginalData(fetchedData);
      } catch (err) {
        if (!isMounted) return;
        setError(err?.response?.data?.message || err?.message || 'Không thể tải thông tin khách hàng.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchInfo();
    return () => {
      isMounted = false;
    };
  }, [auth?.accountId, getAccessToken]);

  const handleSave = async () => {
    const name = String(form.name || '').trim();
    const sdt = String(form.phone || '').trim();
    const address = String(form.address || '').trim();
    const phoneDigits = sdt.replace(/\D/g, '');

    if (!name || !sdt || !address) {
      setError('Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ.');
      setSuccess('');
      return;
    }
    if (phoneDigits.length < 9) {
      setError('Số điện thoại không hợp lệ.');
      setSuccess('');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const accessToken = await getAccessToken();
      if (!accessToken) throw new Error('Không tìm thấy token đăng nhập.');

      await customerApi.updateMe({ name, sdt, address }, accessToken);
      setSuccess('Đã cập nhật thông tin thành công.');
      setOriginalData({ name, phone: sdt, address }); // Cập nhật lại data gốc
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Cập nhật thông tin thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fa]">
      <Header />
      
      <main className="flex-1 w-full max-w-6xl px-6 py-10 mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Hồ sơ của tôi</h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <p className="font-medium text-slate-500">Đang tải thông tin...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            
            {/* CỘT TRÁI: TÓM TẮT THÔNG TIN (Mô phỏng cột "Customer Information" trong ảnh) */}
            <div className="space-y-6 lg:col-span-4">
              <div className="p-6 bg-white border shadow-sm border-slate-100 rounded-2xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center justify-center w-16 h-16 text-xl font-bold text-blue-600 bg-blue-100 rounded-full">
                    {originalData?.name ? originalData.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{originalData?.name || 'Chưa cập nhật'}</h2>
                    <p className="text-sm text-slate-500">Thành viên Paceward</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <PhoneIcon className="text-slate-400 mt-0.5" fontSize="small" />
                    <div>
                      <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">Số điện thoại</p>
                      <p className="text-sm font-medium text-slate-900 mt-0.5">{originalData?.phone || 'Chưa có số điện thoại'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <HomeIcon className="text-slate-400 mt-0.5" fontSize="small" />
                    <div>
                      <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">Địa chỉ giao hàng</p>
                      <p className="text-sm font-medium text-slate-900 mt-0.5 leading-relaxed">{originalData?.address || 'Chưa có địa chỉ'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CỘT PHẢI: FORM CHỈNH SỬA */}
            <div className="lg:col-span-8">
              <div className="p-8 bg-white border shadow-sm border-slate-100 rounded-2xl">
                <h3 className="mb-6 text-xl font-bold text-slate-900">Chỉnh sửa thông tin</h3>
                
                {error && (
                  <div className="p-4 mb-6 text-sm font-medium text-red-700 border border-red-200 rounded-xl bg-red-50">
                    {error}
                  </div>
                )}
                {success && (
                  <div className="p-4 mb-6 text-sm font-medium text-green-700 border border-green-200 rounded-xl bg-green-50">
                    {success}
                  </div>
                )}

                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Họ và tên</label>
                      <input
                        value={form.name}
                        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 text-sm transition-colors border bg-slate-50 rounded-xl border-slate-200 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="Nhập họ và tên"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Số điện thoại</label>
                      <input
                        value={form.phone}
                        onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-4 py-3 text-sm transition-colors border bg-slate-50 rounded-xl border-slate-200 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="Nhập số điện thoại"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Địa chỉ giao hàng chi tiết</label>
                    <textarea
                      value={form.address}
                      onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                      className="w-full px-4 py-3 text-sm bg-slate-50 border rounded-xl min-h-[100px] border-slate-200 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                      placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button
                      size="lg"
                      className="px-8 font-semibold text-white transition-all bg-blue-600 hover:bg-blue-700 rounded-xl active:scale-95"
                      onClick={handleSave}
                      disabled={saving}
                    >
                      {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
