import React from 'react';
import useCustomers from '../../../hooks/useCustomers';

const RANK_LABEL = {
  0: 'Standard',
  1: 'Silver',
  2: 'Gold',
  3: 'Diamond'
};

const CustomerManagement = () => {
  const { customers, isLoading, error, searchTerm, setSearchTerm } = useCustomers();

  const normalizeRank = (rank) => {
    if (typeof rank === 'number') return RANK_LABEL[rank] || 'Standard';
    if (typeof rank === 'string' && rank.trim()) return rank;
    return 'Standard';
  };

  const renderRankBadge = (rank) => {
    const rankLabel = normalizeRank(rank);
    let colorClass = 'bg-gray-100 text-gray-800 border border-gray-200';

    if (rankLabel === 'Silver') colorClass = 'bg-cyan-100 text-cyan-800 border border-cyan-200';
    if (rankLabel === 'Gold') colorClass = 'bg-yellow-100 text-yellow-800 border border-yellow-200';
    if (rankLabel === 'Diamond') colorClass = 'bg-purple-100 text-purple-800 border border-purple-200';

    return (
      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClass}`}>
        {rankLabel}
      </span>
    );
  };

  if (isLoading) {
    return <div className="p-10 text-center text-gray-500 animate-pulse">Đang tải dữ liệu khách hàng...</div>;
  }

  if (error) {
    return <div className="p-10 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý khách hàng</h1>
          <p className="text-sm text-gray-500">Hệ thống quản trị Paceward</p>
        </div>
        <div className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border rounded-lg shadow-sm">
          Tổng khách hàng: <span className="font-bold text-blue-600">{customers.length}</span>
        </div>
      </div>

      <div className="p-4 bg-white border-b border-gray-100 shadow-sm rounded-t-xl">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            type="text"
            className="block w-full py-2 pl-10 pr-3 leading-5 placeholder-gray-400 transition duration-150 ease-in-out border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Tìm kiếm theo tên, số điện thoại..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-hidden bg-white border border-t-0 border-gray-200 shadow-sm rounded-b-xl">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">ID</th>
                <th className="px-6 py-4 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Thông tin khách hàng</th>
                <th className="px-6 py-4 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Liên hệ</th>
                <th className="px-6 py-4 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Địa chỉ</th>
                <th className="px-6 py-4 text-xs font-medium tracking-wider text-center text-gray-500 uppercase">Member Point</th>
                <th className="px-6 py-4 text-xs font-medium tracking-wider text-center text-gray-500 uppercase">Hạng (Rank)</th>
                <th className="px-6 py-4 text-xs font-medium tracking-wider text-center text-gray-500 uppercase">Tác vụ</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {customers.length > 0 ? (
                customers.map((customer) => (
                  <tr key={customer.idCustomer} className="transition duration-150 hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">#{customer.idCustomer}</td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 w-10 h-10">
                          <div className="flex items-center justify-center w-10 h-10 text-sm font-bold text-white rounded-full bg-gradient-to-tr from-pink-400 to-blue-500">
                            {customer.name?.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                          <div className="text-xs text-gray-500">{customer.description || 'Chưa có mô tả'}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{customer.sdt || '---'}</div>
                      <div className="text-xs text-gray-400">Mobile</div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                      {customer.address?.length > 30 ? `${customer.address.substring(0, 30)}...` : customer.address || '---'}
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className="text-sm font-semibold text-blue-700">
                        {(Number(customer.memberPoint) || 0).toLocaleString('vi-VN')}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap">{renderRankBadge(customer.rank)}</td>

                    <td className="px-6 py-4 text-sm font-medium text-center whitespace-nowrap">
                      <button className="text-gray-400 transition duration-200 hover:text-blue-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-sm text-center text-gray-500">
                    Không tìm thấy khách hàng nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Hiển thị <span className="font-medium">1</span> đến <span className="font-medium">{customers.length}</span> kết quả
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                <button className="relative inline-flex items-center px-2 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-l-md hover:bg-gray-50">
                  Trang trước
                </button>
                <button className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50">
                  1
                </button>
                <button className="relative inline-flex items-center px-2 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-r-md hover:bg-gray-50">
                  Trang sau
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerManagement;
