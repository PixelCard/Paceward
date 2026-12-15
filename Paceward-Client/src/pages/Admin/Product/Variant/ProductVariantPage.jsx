import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, IconButton, Tooltip } from "@mui/material";
import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  AutoFixHigh as MagicIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Menu as MenuIcon,
  Save as SaveIcon,
  Tune as OptionValueIcon,
} from "@mui/icons-material";

import Sidebar from "../../../../components/navigation/Sidebar";
import useProductVariants from "../../../../hooks/useProductVariants";
import { VARIANT_STATUS } from "../../../../constrants/status";

const DEFAULT_SHOE_SIZES = [35, 36, 37, 38, 39, 40, 41, 42, 43, 44];

const toInt = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const generateAutoSku = () => {
  const randomStr = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `SKU-${randomStr}`;
};

const getVariantId = (variant) =>
  variant?.id ?? variant?.variantId ?? variant?.variantID ?? variant?.productVariantId ?? null;

const ProductVariantPage = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("products");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlProductId = searchParams.get("productId");
  const [currentProductId, setCurrentProductId] = useState(toInt(urlProductId, 0));

  const {
    variants,
    loading,
    error,
    fetchVariants,
    createVariant,
    createVariantsBulk,
    updateVariant,
    deleteVariant,
  } = useProductVariants();

  const [formData, setFormData] = useState({
    id: 0,
    productId: currentProductId,
    sku: "",
    variantName: "",
    quantity: 0,
    status: VARIANT_STATUS.ACTIVE,
  });

  const [isEditMode, setIsEditMode] = useState(false);
  const [formError, setFormError] = useState("");
  const [selectedSizes, setSelectedSizes] = useState([]);

  useEffect(() => {
    setCurrentProductId(toInt(urlProductId, 0));
  }, [urlProductId]);

  useEffect(() => {
    if (currentProductId > 0) {
      fetchVariants(currentProductId);
      setFormData((prev) => ({ ...prev, productId: currentProductId }));
    }
  }, [currentProductId, fetchVariants]);

  useEffect(() => {
    setSelectedSizes([]);
  }, [currentProductId]);

  const handleAutoSKU = () => {
    setFormData((prev) => ({ ...prev, sku: generateAutoSku() }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "quantity" || name === "status" ? toInt(value, 0) : value,
    }));

    if (name === "variantName") {
      setFormError("");
    }
  };

  const checkDuplicateName = (name, currentId) => {
    const target = (name || "").trim().toLowerCase();
    return variants.some(
      (v) => (v.variantName || "").trim().toLowerCase() === target && getVariantId(v) !== currentId
    );
  };

  const extractSizeFromVariantName = (variantName) => {
    const text = String(variantName || "").trim().toLowerCase();
    const match = text.match(/(?:size\s*)?(\d{2})/i);
    if (!match) return null;

    const size = toInt(match[1], 0);
    return DEFAULT_SHOE_SIZES.includes(size) ? size : null;
  };

  const existingSizeSet = useMemo(() => {
    const set = new Set();
    for (const v of variants || []) {
      const size = extractSizeFromVariantName(v.variantName);
      if (size != null) set.add(size);
    }
    return set;
  }, [variants]);

  const missingSizes = useMemo(() => {
    return DEFAULT_SHOE_SIZES.filter((size) => !existingSizeSet.has(size));
  }, [existingSizeSet]);

  const toggleSizeSelection = (size) => {
    if (existingSizeSet.has(size)) return;
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size].sort((a, b) => a - b)
    );
  };

  const handleSelectAllMissingSizes = () => {
    setSelectedSizes(missingSizes);
  };

  const handleClearSelectedSizes = () => {
    setSelectedSizes([]);
  };

  const handleCreateSelectedSizes = async () => {
    if (!currentProductId) {
      setFormError("Vui lòng chọn sản phẩm trước khi tạo biến thể.");
      return;
    }

    setFormError("");

    if (selectedSizes.length === 0) {
      setFormError("Vui lòng chọn ít nhất 1 size trước khi tạo.");
      return;
    }

    const sizesToCreate = selectedSizes.filter((size) => !existingSizeSet.has(size));

    if (sizesToCreate.length === 0) {
      setFormError("Các size đã chọn đã tồn tại, không cần tạo thêm.");
      return;
    }

    const ok = window.confirm(
      `Tạo ${sizesToCreate.length} biến thể size đã chọn cho sản phẩm #${currentProductId}?`
    );
    if (!ok) return;

    const payloads = sizesToCreate.map((size) => ({
      productId: currentProductId,
      sku: generateAutoSku(),
      variantName: `Size ${size}`,
      quantity: 0,
      status: VARIANT_STATUS.ACTIVE,
    }));

    const result = await createVariantsBulk(payloads, currentProductId);

    if (result.success) {
      setSelectedSizes([]);
      return;
    }

    if (result.created > 0) {
      const failedSizeSet = new Set(
        (result.failed || [])
          .map((f) => extractSizeFromVariantName(f.item?.variantName))
          .filter((s) => s != null)
      );
      const createdSizes = sizesToCreate.filter((s) => !failedSizeSet.has(s));
      if (createdSizes.length > 0) {
        setSelectedSizes((prev) => prev.filter((s) => !createdSizes.includes(s)));
      }
      setFormError(
        `Đã tạo ${result.created}/${payloads.length} biến thể. Một số biến thể bị lỗi, vui lòng kiểm tra lại.`
      );
      return;
    }

    setFormError("Không thể tạo biến thể size tự động. Vui lòng thử lại.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.sku) {
      setFormError("Vui lòng bấm nút tạo tự động để sinh SKU.");
      return;
    }

    if (!formData.variantName.trim()) {
      setFormError("Tên biến thể là bắt buộc.");
      return;
    }

    if (checkDuplicateName(formData.variantName, formData.id)) {
      setFormError("Tên biến thể này đã tồn tại cho sản phẩm này.");
      return;
    }

    const payload = {
      ...formData,
      productId: currentProductId,
      quantity: toInt(formData.quantity, 0),
      status: toInt(formData.status, VARIANT_STATUS.ACTIVE),
    };

    const result = isEditMode
      ? await updateVariant(formData.id, payload)
      : await createVariant(payload);

    if (result && result.success) {
      resetForm();
    }
  };

  const handleEdit = (variant) => {
    setFormData({
      id: getVariantId(variant),
      productId: variant.productId,
      sku: variant.sku,
      variantName: variant.variantName,
      quantity: toInt(variant.quantity, 0),
      status: toInt(variant.status, VARIANT_STATUS.ACTIVE),
    });
    setFormError("");
    setIsEditMode(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setFormData({
      id: 0,
      productId: currentProductId,
      sku: "",
      variantName: "",
      quantity: 0,
      status: VARIANT_STATUS.ACTIVE,
    });
    setFormError("");
    setIsEditMode(false);
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        basePath="/admin-dashboard"
      />

      <main className="flex-1 w-full transition-all duration-300">
        <Box sx={{ display: { xs: "block", lg: "none" }, p: 2, pb: 0 }}>
          <IconButton onClick={() => setIsMobileOpen(true)}>
            <MenuIcon />
          </IconButton>
        </Box>

        <div className="p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-4">
              <button
                onClick={handleGoBack}
                className="flex items-center text-gray-500 hover:text-indigo-600 transition-colors font-medium text-sm group"
              >
                <ArrowBackIcon fontSize="small" className="mr-1 group-hover:-translate-x-1 transition-transform" />
                Quay lại danh sách sản phẩm
              </button>
            </div>

            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Biến thể sản phẩm</h1>
                <p className="text-gray-500 mt-1">
                  Quản lý các phiên bản (Size, Màu sắc) cho Product ID:
                  <span className="font-mono font-bold text-indigo-600"> #{currentProductId}</span>
                </p>
              </div>

              <div className="text-sm text-slate-600">
                Đã chọn: <span className="font-semibold text-indigo-700">{selectedSizes.length}</span> size
              </div>
            </div>

            <div className="mb-6 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-indigo-800">Chọn size muốn tạo cho sản phẩm hiện tại</p>
                  <p className="text-xs text-indigo-600">Các size đã tồn tại sẽ bị khóa và không thể chọn.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAllMissingSizes}
                    className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition"
                  >
                    Chọn tất cả size thiếu
                  </button>
                  <button
                    type="button"
                    onClick={handleClearSelectedSizes}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Bỏ chọn
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateSelectedSizes}
                    disabled={loading || !currentProductId || selectedSizes.length === 0}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <AddIcon sx={{ fontSize: 14 }} />
                    Tạo biến thể đã chọn
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {DEFAULT_SHOE_SIZES.map((size) => {
                  const exists = existingSizeSet.has(size);
                  const isSelected = selectedSizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSizeSelection(size)}
                      disabled={exists}
                      className={`rounded-lg px-3 py-1.5 text-sm font-semibold border transition ${
                        exists
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : isSelected
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {(error || formError) && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r shadow-sm animate-fade-in">
                <p className="text-sm text-red-700 font-medium">{formError ? formError : `Lỗi hệ thống: ${error}`}</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky top-6">
                  <div className={`p-4 border-b ${isEditMode ? "bg-amber-50 border-amber-100" : "bg-indigo-50 border-indigo-100"}`}>
                    <h3 className={`font-bold text-lg flex items-center gap-2 ${isEditMode ? "text-amber-700" : "text-indigo-700"}`}>
                      {isEditMode ? <EditIcon fontSize="small" /> : <AddIcon fontSize="small" />}
                      {isEditMode ? "Cập nhật biến thể" : "Thêm mới biến thể"}
                    </h3>
                  </div>

                  <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="group">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Mã SKU <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          name="sku"
                          value={formData.sku}
                          readOnly
                          placeholder="Bấm nút bên cạnh để tạo mã"
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-gray-100 text-gray-500 cursor-not-allowed focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAutoSKU}
                          className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg border border-indigo-200 transition-all duration-300 transform active:scale-95 hover:rotate-12"
                        >
                          <MagicIcon fontSize="small" />
                        </button>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 italic">SKU được tạo tự động để đảm bảo duy nhất.</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Tên biến thể <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="variantName"
                        value={formData.variantName}
                        onChange={handleChange}
                        required
                        placeholder="VD: Size 42"
                        className={`w-full px-4 py-2 rounded-lg border ${
                          formError && formError.includes("Tên")
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 focus:ring-indigo-500"
                        } focus:ring-2 focus:border-transparent outline-none transition-all duration-200`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Số lượng</label>
                        <input
                          type="number"
                          name="quantity"
                          value={formData.quantity}
                          onChange={handleChange}
                          min="0"
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all duration-200"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Trạng thái</label>
                        <select
                          name="status"
                          value={formData.status}
                          onChange={handleChange}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all duration-200 bg-white"
                        >
                          <option value={VARIANT_STATUS.ACTIVE}>Hoạt động</option>
                          <option value={VARIANT_STATUS.INACTIVE}>Ngừng hoạt động</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                      <button
                        type="submit"
                        disabled={loading}
                        className={`flex-1 py-2.5 px-4 rounded-lg text-white font-medium shadow-md transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center gap-2 ${
                          loading
                            ? "bg-gray-400 cursor-not-allowed"
                            : isEditMode
                            ? "bg-amber-500 hover:bg-amber-600"
                            : "bg-indigo-600 hover:bg-indigo-700"
                        }`}
                      >
                        {loading ? (
                          "Đang xử lý..."
                        ) : (
                          <>
                            <SaveIcon fontSize="small" />
                            {isEditMode ? "Lưu thay đổi" : "Thêm mới"}
                          </>
                        )}
                      </button>

                      {isEditMode && (
                        <button
                          type="button"
                          onClick={resetForm}
                          className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-red-500 transition-colors duration-200"
                        >
                          <CloseIcon />
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold tracking-wider">
                          <th className="p-4">Variant ID</th>
                          <th className="p-4">SKU</th>
                          <th className="p-4">Tên biến thể</th>
                          <th className="p-4 text-center">Tồn kho</th>
                          <th className="p-4 text-center">Trạng thái</th>
                          <th className="p-4 text-right">Hành động</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {loading && variants.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="p-8 text-center text-gray-400">
                              Đang tải dữ liệu...
                            </td>
                          </tr>
                        ) : variants.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="p-8 text-center text-gray-400 italic">
                              Chưa có biến thể nào.
                            </td>
                          </tr>
                        ) : (
                          variants.map((v, index) => {
                            const variantId = getVariantId(v);
                            return (
                            <tr key={variantId ?? index} className="group hover:bg-indigo-50/40 transition-colors duration-200">
                              <td className="p-4 font-mono text-sm text-gray-500">#{variantId ?? "---"}</td>
                              <td className="p-4 font-mono text-sm font-medium text-gray-600">{v.sku}</td>
                              <td className="p-4 font-medium text-gray-800">{v.variantName}</td>
                              <td className="p-4 text-center">
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-bold ${
                                    v.quantity > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                  }`}
                                >
                                  {v.quantity}
                                </span>
                              </td>
                              <td className="p-4 text-center">
                                <span
                                  className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    toInt(v.status, VARIANT_STATUS.INACTIVE) === VARIANT_STATUS.ACTIVE
                                      ? "bg-green-100 text-green-800"
                                      : "bg-gray-100 text-gray-500"
                                  }`}
                                >
                                  {toInt(v.status, VARIANT_STATUS.INACTIVE) === VARIANT_STATUS.ACTIVE
                                    ? "Hoạt động"
                                    : "Ngừng hoạt động"}
                                </span>
                              </td>

                              <td className="p-4 text-right">
                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                                  <Tooltip title="Quản lý OptionValue" arrow>
                                    <button
                                      onClick={() => navigate(`/variants/${variantId}/option-values`)}
                                      disabled={variantId == null}
                                      className="p-2 bg-white text-cyan-600 rounded-lg shadow-sm border border-gray-200 hover:bg-cyan-600 hover:text-white hover:border-cyan-600 transition-all duration-200 hover:scale-110 active:scale-95"
                                    >
                                      <OptionValueIcon fontSize="small" />
                                    </button>
                                  </Tooltip>

                                  <Tooltip title="Chỉnh sửa" arrow>
                                    <button
                                      onClick={() => handleEdit(v)}
                                      className="p-2 bg-white text-indigo-600 rounded-lg shadow-sm border border-gray-200 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all duration-200 hover:scale-110 active:scale-95"
                                    >
                                      <EditIcon fontSize="small" />
                                    </button>
                                  </Tooltip>

                                  <Tooltip title="Xóa biến thể" arrow>
                                    <button
                                      onClick={() => variantId != null && deleteVariant(variantId, currentProductId)}
                                      disabled={variantId == null}
                                      className="p-2 bg-white text-red-500 rounded-lg shadow-sm border border-gray-200 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-200 hover:scale-110 active:scale-95"
                                    >
                                      <DeleteIcon fontSize="small" />
                                    </button>
                                  </Tooltip>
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
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductVariantPage;
