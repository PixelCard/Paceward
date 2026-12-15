import React, { useEffect, useMemo, useState } from 'react';
import { productQuestionApi } from '../../../api/Product/productQuestions';
import { useAuth } from '../../../Context/AuthProvider';
import useRefreshToken from '../../../hooks/useRefreshToken';

const formatDateTime = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('vi-VN');
};

const isCustomerMessage = (senderType) => Number(senderType) === 1;

export default function ProductQuestionsPage() {
  const { auth } = useAuth();
  const refresh = useRefreshToken();
  const [threads, setThreads] = useState([]);
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [filterAnswered, setFilterAnswered] = useState('all');
  const [draftReply, setDraftReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const getAccessToken = async () => auth?.accessToken || (await refresh())?.accessToken || '';

  const fetchThreads = async (preferredThreadId = null) => {
    setLoading(true);
    setError('');

    try {
      const accessToken = await getAccessToken();
      const answered =
        filterAnswered === 'all'
          ? undefined
          : filterAnswered === 'answered';

      const res = await productQuestionApi.getForAdmin(accessToken, answered);
      const list = Array.isArray(res?.data) ? res.data : [];
      setThreads(list);

      if (list.length === 0) {
        setSelectedThreadId(null);
        return;
      }

      const resolvedThreadId =
        preferredThreadId && list.some((item) => item.productQuestionThreadId === preferredThreadId)
          ? preferredThreadId
          : selectedThreadId && list.some((item) => item.productQuestionThreadId === selectedThreadId)
            ? selectedThreadId
            : list[0].productQuestionThreadId;

      setSelectedThreadId(resolvedThreadId);
    } catch (err) {
      setError(err?.response?.data?.message || 'Khong the tai hoi dap san pham.');
      setThreads([]);
      setSelectedThreadId(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, [filterAnswered]);

  const selectedThread = useMemo(
    () => threads.find((item) => item.productQuestionThreadId === selectedThreadId) || null,
    [threads, selectedThreadId]
  );

  const handleReply = async () => {
    if (!selectedThread) return;

    const content = String(draftReply || '').trim();
    if (!content) return;

    setSending(true);
    try {
      const accessToken = await getAccessToken();
      await productQuestionApi.answer(
        selectedThread.productQuestionThreadId,
        { content },
        accessToken
      );
      setDraftReply('');
      await fetchThreads(selectedThread.productQuestionThreadId);
    } catch (err) {
      setError(err?.response?.data?.message || 'Khong the gui phan hoi.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Hoi dap san pham</h2>
          <p className="mt-1 text-sm text-slate-500">
            Theo doi trao doi giua khach hang va shop theo tung san pham.
          </p>
        </div>

        <select
          value={filterAnswered}
          onChange={(event) => setFilterAnswered(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2"
        >
          <option value="all">Tat ca</option>
          <option value="unanswered">Chua co admin tra loi</option>
          <option value="answered">Da co admin tra loi</option>
        </select>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <div className="rounded-3xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-semibold text-slate-900">Danh sach hoi thoai</h3>
          </div>

          <div className="max-h-[720px] overflow-y-auto">
            {!loading && threads.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">Chua co hoi thoai nao phu hop bo loc.</div>
            ) : (
              threads.map((item) => {
                const isActive = item.productQuestionThreadId === selectedThreadId;
                const lastMessage = item.messages?.[item.messages.length - 1];

                return (
                  <button
                    key={item.productQuestionThreadId}
                    type="button"
                    onClick={() => setSelectedThreadId(item.productQuestionThreadId)}
                    className={`w-full border-b border-slate-100 px-5 py-4 text-left transition ${
                      isActive ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {item.productName || `SP #${item.productId}`}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{item.customerName}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          item.hasAdminReply
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.hasAdminReply ? 'Da reply' : 'Moi'}
                      </span>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                      {lastMessage?.content || 'Chua co tin nhan'}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      {formatDateTime(item.lastMessageAtUtc)}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-100 bg-white shadow-sm">
          {selectedThread ? (
            <>
              <div className="border-b border-slate-100 px-6 py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {selectedThread.productName || `SP #${selectedThread.productId}`}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {selectedThread.customerName} • Bat dau {formatDateTime(selectedThread.createdAtUtc)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedThread.hasAdminReply
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {selectedThread.hasAdminReply ? 'Da co phan hoi admin' : 'Dang cho admin phan hoi'}
                  </span>
                </div>
              </div>

              <div className="max-h-[520px] space-y-4 overflow-y-auto px-6 py-5">
                {(selectedThread.messages || []).map((message) => {
                  const fromCustomer = isCustomerMessage(message.senderType);

                  return (
                    <div
                      key={message.productQuestionMessageId}
                      className={`flex ${fromCustomer ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-3 shadow-sm ${
                          fromCustomer
                            ? 'bg-slate-100 text-slate-800'
                            : 'bg-slate-900 text-white'
                        }`}
                      >
                        <p className="text-xs font-semibold opacity-80">
                          {fromCustomer ? selectedThread.customerName : 'Admin'} • {formatDateTime(message.createdAtUtc)}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">
                          {message.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 px-6 py-5">
                <textarea
                  value={draftReply}
                  onChange={(event) => setDraftReply(event.target.value)}
                  placeholder="Nhap noi dung phan hoi cho khach hang..."
                  className="min-h-28 w-full rounded-2xl border border-slate-200 p-3 focus:border-blue-500 focus:outline-none"
                />
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleReply}
                    disabled={sending || !draftReply.trim()}
                    className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {sending ? 'Dang gui...' : 'Gui phan hoi'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-[420px] items-center justify-center p-6 text-sm text-slate-500">
              Chon mot hoi thoai de xem noi dung.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
