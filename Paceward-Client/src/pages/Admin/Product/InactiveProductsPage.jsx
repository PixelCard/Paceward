import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useProducts from "../../../hooks/useProducts";

const PRODUCT_STATUS = { ACTIVE: 1, INACTIVE: 0 };

const getProductId = (p) => p?.productID ?? p?.id ?? p?.ProductID ?? null;
const getCategoryId = (p) => p?.accessoriesID ?? p?.categoryID ?? p?.CategoryID ?? p?.accessoryID ?? null;
const getProviderId = (p) => p?.providerID ?? p?.ProviderID ?? p?.providerId ?? p?.idProvider ?? null;
const getRowVersion = (p) => p?.rowVersionBase64 ?? p?.rowVersion ?? p?.RowVersionBase64 ?? null;

const normalizeStatus = (value) => {
  const numeric = Number(value);
  if (numeric === PRODUCT_STATUS.ACTIVE) return PRODUCT_STATUS.ACTIVE;
  if (numeric === PRODUCT_STATUS.INACTIVE) return PRODUCT_STATUS.INACTIVE;

  const raw = String(value ?? "").trim().toLowerCase();
  if (raw === "active" || raw === "true") return PRODUCT_STATUS.ACTIVE;
  if (raw === "inactive" || raw === "false") return PRODUCT_STATUS.INACTIVE;
  return PRODUCT_STATUS.ACTIVE;
};

const toNumberOrNull = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

export default function InactiveProductsPage() {
  const navigate = useNavigate();
  const { products, loading, error, updateProduct, deleteProductPermanent } = useProducts();
  const [searchTerm, setSearchTerm] = useState("");

  const inactiveProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = (products || []).filter((p) => normalizeStatus(p?.status) === PRODUCT_STATUS.INACTIVE);

    if (!q) return list;
    return list.filter((p) => {
      const name = String(p?.productName || "").toLowerCase();
      const id = String(getProductId(p) ?? "").toLowerCase();
      return name.includes(q) || id.includes(q);
    });
  }, [products, searchTerm]);

  const handlePermanentDelete = async (product) => {
    const id = getProductId(product);
    if (id == null) return;

    const ok = window.confirm(
      "Ban chac chan muon XOA VINH VIEN san pham nay? Hanh dong nay khong the hoan tac."
    );
    if (!ok) return;

    await deleteProductPermanent(id, getRowVersion(product));
  };

  const handleRestore = async (product) => {
    const id = getProductId(product);
    if (id == null) return;

    const ok = window.confirm("Ban chac chan muon KHOI PHUC san pham nay?");
    if (!ok) return;

    const accessoriesID = toNumberOrNull(getCategoryId(product));
    const providerID = toNumberOrNull(getProviderId(product));

    if (accessoriesID == null || providerID == null) {
      window.alert("Khong the khoi phuc: thieu danh muc hoac nha cung cap hop le.");
      return;
    }

    await updateProduct({
      productID: id,
      productName: product?.productName || "",
      shortDescription: product?.shortDescription || "",
      accessoriesID,
      providerID,
      status: PRODUCT_STATUS.ACTIVE,
      rowVersionBase64: getRowVersion(product) || "",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-slate-50 px-4 py-8">
      {loading && <div className="fixed left-0 top-0 z-50 h-1 w-full animate-pulse bg-rose-500" />}

      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-600">Kho Luu Tru</p>
            <h1 className="text-2xl font-bold text-slate-900">San Pham Inactive</h1>
            <p className="text-sm text-slate-600">
              Danh sách sản phẩm đã ngưng hoạt động. Ban có thể xóa vĩnh viễn tại đây.
            </p>
          </div>

          <button
            onClick={() => navigate("/admin-dashboard?tab=products")}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Quay lại trang Quản lý Sản Phẩm
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <input
            type="text"
            placeholder="Tim theo ten hoac ID san pham inactive..."
            className="w-full p-2 text-slate-700 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <tr>
                <th className="border-b p-4">ID</th>
                <th className="border-b p-4">Sản phẩm</th>
                <th className="border-b p-4">Trạng thái</th>
                <th className="border-b p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : inactiveProducts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    Khong co san pham inactive
                  </td>
                </tr>
              ) : (
                inactiveProducts.map((product) => {
                  const id = getProductId(product);
                  return (
                    <tr key={String(id)} className="hover:bg-slate-50">
                      <td className="p-4 font-mono text-sm text-slate-600">#{id}</td>
                      <td className="p-4">
                        <p className="font-semibold text-slate-900">{product?.productName || "(Chua co ten)"}</p>
                        <p className="mt-1 text-xs text-slate-500">{product?.shortDescription || "Khong co mo ta"}</p>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                          Inactive
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleRestore(product)}
                            className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                          >
                            Khoi phuc
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePermanentDelete(product)}
                            className="rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                          >
                            Xoa vinh vien
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
