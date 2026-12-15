import React, { useEffect, useMemo, useState } from "react";
import useCategories from "../../../hooks/useCategories";
import useProducts from "../../../hooks/useProducts";
import useProviders from "../../../hooks/useProvider";
import { useNavigate } from "react-router-dom";
import notify from "../../../utils/notify";

import {
  Box,
  Chip,
  Collapse,
  Fade,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  Add as AddIcon,
  Business as BusinessIcon,
  Category as CategoryIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  InfoOutlined as InfoOutlinedIcon,
  Inventory2 as Inventory2Icon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  MoreVert as MoreVertIcon,
  Search as SearchIcon,
  Save as SaveIcon,
  Style as StyleIcon,
  ViewModule as ViewModuleIcon,
  Visibility as VisibilityIcon,
} from "@mui/icons-material";

const PRODUCT_STATUS = { ACTIVE: 1, INACTIVE: 0 };

const getProductId = (p) => p?.productID ?? p?.id ?? p?.ProductID ?? null;
const getCategoryId = (p) => p?.accessoriesID ?? p?.categoryID ?? p?.CategoryID ?? p?.accessoryID ?? null;
const getProviderId = (p) => p?.providerID ?? p?.ProviderID ?? p?.providerId ?? p?.idProvider ?? null;
const getRowVersion = (p) => p?.rowVersionBase64 ?? p?.rowVersion ?? p?.RowVersionBase64 ?? "";

const toNumber = (value, fallback = Number.NaN) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const compareIdAsc = (a, b) => toNumber(a?.id, 0) - toNumber(b?.id, 0);
const compareIdDesc = (a, b) => toNumber(b?.id, 0) - toNumber(a?.id, 0);

const normalizeStatus = (value) => {
  const numeric = Number(value);
  if (numeric === PRODUCT_STATUS.ACTIVE) return PRODUCT_STATUS.ACTIVE;
  if (numeric === PRODUCT_STATUS.INACTIVE) return PRODUCT_STATUS.INACTIVE;

  const raw = String(value ?? "").trim().toLowerCase();
  if (raw === "active" || raw === "true") return PRODUCT_STATUS.ACTIVE;
  if (raw === "inactive" || raw === "false") return PRODUCT_STATUS.INACTIVE;

  return PRODUCT_STATUS.ACTIVE;
};

const getProductImageUrl = (p) => {
  return (
    p?.imageUrl ??
    p?.image ??
    p?.thumbnailUrl ??
    p?.thumbnail ??
    p?.productImage ??
    p?.photoUrl ??
    ""
  );
};

export default function ProductManagement() {
  const { products, loading, error, createProduct, updateProduct, deleteProduct } = useProducts();
  const { categories, refresh: refreshCategories } = useCategories();
  const { providers, refresh: refreshProviders } = useProviders();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [expandedRow, setExpandedRow] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedProductForMenu, setSelectedProductForMenu] = useState(null);
  const isMenuOpen = Boolean(anchorEl);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const initialFormState = {
    productName: "",
    shortDescription: "",
    status: PRODUCT_STATUS.ACTIVE,
    accessoriesID: "",
    providerID: "",
    isVisibleOnHome: true,
    isHot: false,
    productID: null,
    rowVersionBase64: "",
  };

  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  useEffect(() => {
    refreshProviders();
  }, [refreshProviders]);

  const categoryOptions = useMemo(() => {
    return (categories || [])
      .map((c) => {
        const id = c.id ?? c.categoryID ?? c.CategoryID;
        const name = c.name ?? c.categoryName ?? c.CategoryName ?? "Danh mục chưa đặt tên";
        return { id, name };
      })
      .filter((c) => c.id != null)
      .sort(compareIdDesc);
  }, [categories]);

  const providerOptions = useMemo(() => {
    return (providers || [])
      .map((p) => {
        const id = p.providerID ?? p.id ?? p.ProviderID;
        const name = p.providerName ?? p.ProviderName ?? p.name ?? "Nhà cung cấp chưa đặt tên";
        return { id, name };
      })
      .filter((p) => p.id != null)
      .sort(compareIdAsc);
  }, [providers]);

  const getCategoryName = (id) => {
    if (id == null || id === "") return "Chưa chọn";
    const found = (categories || []).find((c) => (c.id ?? c.categoryID ?? c.CategoryID) == id);
    if (!found) return `ID: ${id}`;
    return found.name ?? found.categoryName ?? found.CategoryName ?? `Danh mục ${id}`;
  };

  const getProviderName = (id) => {
    if (id == null || id === "") return "Chưa chọn";
    const found = (providers || []).find((p) => (p.providerID ?? p.id ?? p.ProviderID) == id);
    if (!found) return `ID: ${id}`;
    return found.providerName ?? found.ProviderName ?? found.name ?? `Provider ${id}`;
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = (products || []).filter((p) => normalizeStatus(p?.status) === PRODUCT_STATUS.ACTIVE);

    if (!q) return list;

    return list.filter((p) => {
      const name = (p.productName || "").toLowerCase();
      const pid = String(getProductId(p) ?? "").toLowerCase();
      return name.includes(q) || pid.includes(q);
    });
  }, [products, searchTerm]);

  const statusChip = (status) => {
    const isActive = Number(status) === PRODUCT_STATUS.ACTIVE;

    return (
      <Chip
        label={isActive ? "Hoạt động" : "Ngừng hoạt động"}
        color={isActive ? "success" : "default"}
        size="small"
        variant={isActive ? "filled" : "outlined"}
        sx={{ fontWeight: 700 }}
      />
    );
  };

  const openProductVariants = (productId, mode = "list") => {
    if (productId == null) return;
    const suffix = mode === "create" ? "&action=create" : "";
    navigate(`/product-variants?productId=${productId}${suffix}`);
  };

  const openProductDetails = (productId) => {
    if (productId == null) return;
    navigate(`/products/${productId}/details`);
  };

  const handleToggleRow = (productId) => {
    setExpandedRow((prev) => (prev === productId ? null : productId));
  };

  const handleMenuClick = (event, product) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedProductForMenu(product);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedProductForMenu(null);
  };

  const handleOpenCreate = () => {
    setFormData({ ...initialFormState });
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setFormData({
      productName: product.productName || "",
      shortDescription: product.shortDescription || "",
      status: normalizeStatus(product.status ?? PRODUCT_STATUS.ACTIVE),
      accessoriesID: String(getCategoryId(product) ?? ""),
      providerID: String(getProviderId(product) ?? ""),
      isVisibleOnHome: Boolean(product.isVisibleOnHome ?? product.IsVisibleOnHome ?? true),
      isHot: Boolean(product.isHot ?? product.IsHot ?? false),
      productID: getProductId(product),
      rowVersionBase64: getRowVersion(product) || "",
    });
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleEditFromMenu = () => {
    if (selectedProductForMenu) handleOpenEdit(selectedProductForMenu);
    handleMenuClose();
  };

  const handleVariantsFromMenu = () => {
    const productId = getProductId(selectedProductForMenu);
    openProductVariants(productId, "list");
    handleMenuClose();
  };

  const handleDetailsFromMenu = () => {
    const productId = getProductId(selectedProductForMenu);
    openProductDetails(productId);
    handleMenuClose();
  };

  const handleDelete = async (product) => {
    const ok = window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này không?");
    if (!ok) return;

    const pid = getProductId(product);
    const rv = getRowVersion(product);

    if (pid == null) return;
    await deleteProduct(pid, rv);
  };

  const handleDeleteFromMenu = () => {
    if (selectedProductForMenu) handleDelete(selectedProductForMenu);
    handleMenuClose();
  };

  const canSubmit =
    !!formData.productName.trim() &&
    String(formData.accessoriesID).trim() !== "" &&
    String(formData.providerID).trim() !== "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    const accessoriesID = toNumber(formData.accessoriesID);
    const providerID = toNumber(formData.providerID);

    if (!Number.isFinite(accessoriesID) || !Number.isFinite(providerID)) {
      notify.error("Danh muc hoac Nha cung cap chua hop le. Vui long chon lai.");
      return;
    }

    const payload = {
      ...formData,
      isBestSeller: false,
      accessoriesID,
      providerID,
      status: normalizeStatus(formData.status),
    };

    const success = isEditMode ? await updateProduct(payload) : await createProduct(payload);
    if (success) {
      setIsModalOpen(false);
      setFormData({ ...initialFormState });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-slate-50 px-4 py-8">
      {loading && <div className="fixed left-0 top-0 z-50 h-1 w-full animate-pulse bg-indigo-500" />}

      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">Quản lý danh mục</p>
            <h1 className="text-2xl font-bold text-slate-900">Quản lý sản phẩm</h1>
            <p className="text-sm text-slate-600">Tạo mới, cập nhật và quản trị thông tin sản phẩm.</p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-white shadow-sm transition hover:bg-indigo-700"
          >
            <AddIcon fontSize="small" />
            <span className="font-semibold">Thêm sản phẩm</span>
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">
            <InfoOutlinedIcon fontSize="small" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <SearchIcon className="ml-2 text-slate-400" fontSize="small" />
          <input
            type="text"
            placeholder="Tìm theo tên hoặc ID sản phẩm..."
            className="w-full p-2 text-slate-700 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="rounded-xl px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50"
            >
              Xóa lọc
            </button>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <tr>
                <th className="w-12 p-4" />
                <th className="border-b p-4">ID</th>
                <th className="border-b p-4">Sản phẩm</th>
                <th className="border-b p-4">Trạng thái</th>
                <th className="border-b p-4 text-right">Tác vụ</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    Không có dữ liệu sản phẩm.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((raw, index) => {
                  const productId = getProductId(raw);
                  const isOpen = expandedRow === productId;
                  const imageUrl = getProductImageUrl(raw);
                  const totalStock = Math.max(0, toNumber(raw.totalStock ?? raw.TotalStock, 0));

                  return (
                    <React.Fragment key={String(productId ?? `tmp-${index}`)}>
                      <tr
                        onClick={() => productId != null && handleToggleRow(productId)}
                        className={`cursor-pointer transition ${isOpen ? "bg-indigo-50/60" : "hover:bg-slate-50"}`}
                      >
                        <td className="p-4">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (productId != null) handleToggleRow(productId);
                            }}
                          >
                            <KeyboardArrowDownIcon
                              className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                            />
                          </IconButton>
                        </td>

                        <td className="p-4 font-mono text-sm text-slate-500">
                          {productId == null ? "---" : `#${productId}`}
                        </td>

                        <td className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="h-12 w-12 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                              {imageUrl ? (
                                <img src={imageUrl} alt={raw.productName || "Sản phẩm"} className="h-full w-full object-cover" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <Inventory2Icon fontSize="small" className="text-indigo-600" />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="truncate font-semibold text-slate-900">{raw.productName || "(Chưa có tên)"}</div>
                              <div className="mt-1 line-clamp-1 text-xs text-slate-500">
                                {raw.shortDescription || "Chưa có mô tả"}
                              </div>
                              {totalStock <= 0 && (
                                <div className="mt-2">
                                  <Chip
                                    label="Hết hàng - không hiển thị ngoài trang chủ"
                                    color="default"
                                    size="small"
                                    variant="outlined"
                                    sx={{ fontWeight: 700 }}
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="p-4">{statusChip(raw.status)}</td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Tooltip title="Tùy chọn">
                              <IconButton onClick={(e) => handleMenuClick(e, raw)} size="small">
                                <MoreVertIcon />
                              </IconButton>
                            </Tooltip>
                          </div>
                        </td>
                      </tr>

                      <tr>
                        <td colSpan={5} className="border-none p-0">
                          <Collapse
                            in={isOpen}
                            timeout={260}
                            easing={{
                              enter: "cubic-bezier(0.2, 0, 0, 1)",
                              exit: "cubic-bezier(0.4, 0, 0.6, 1)",
                            }}
                            unmountOnExit
                          >
                            <Fade in={isOpen} timeout={220}>
                              <Box sx={{ px: 3, pb: 3 }}>
                                <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-5">
                                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                                    <div>
                                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0f172a" }}>
                                        Thông tin chi tiết
                                      </Typography>
                                      <p className="mt-1 text-sm text-slate-500">Xem nhanh thông tin sản phẩm và thao tác liên quan</p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                      <button
                                        onClick={() => openProductVariants(productId, "list")}
                                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                                        disabled={productId == null}
                                      >
                                        <StyleIcon fontSize="small" />
                                        Xem ProductVariant
                                      </button>

                                      <button
                                        onClick={() => openProductDetails(productId)}
                                        className="inline-flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-700 shadow-sm transition hover:bg-cyan-100"
                                        disabled={productId == null}
                                      >
                                        <VisibilityIcon fontSize="small" />
                                        Xem ProductDetails
                                      </button>
                                    </div>
                                  </div>

                                  <div className="mt-4 space-y-3">
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                        <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
                                          <CategoryIcon fontSize="inherit" /> Danh mục
                                        </p>
                                        <p className="text-sm font-semibold text-slate-900">{getCategoryName(getCategoryId(raw))}</p>
                                      </div>

                                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                        <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
                                          <BusinessIcon fontSize="inherit" /> Nhà cung cấp
                                        </p>
                                        <p className="text-sm font-semibold text-slate-900">{getProviderName(getProviderId(raw))}</p>
                                      </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                      <Chip
                                        label={Boolean(raw.isVisibleOnHome ?? raw.IsVisibleOnHome ?? true) ? "Hiện trang chủ" : "Ẩn khỏi trang chủ"}
                                        color={Boolean(raw.isVisibleOnHome ?? raw.IsVisibleOnHome ?? true) ? "primary" : "default"}
                                        size="small"
                                        variant={Boolean(raw.isVisibleOnHome ?? raw.IsVisibleOnHome ?? true) ? "filled" : "outlined"}
                                        sx={{ fontWeight: 700 }}
                                      />
                                      <Chip
                                        label={Boolean(raw.isHot ?? raw.IsHot ?? false) ? "Hàng hot" : "Không hot"}
                                        color={Boolean(raw.isHot ?? raw.IsHot ?? false) ? "error" : "default"}
                                        size="small"
                                        variant={Boolean(raw.isHot ?? raw.IsHot ?? false) ? "filled" : "outlined"}
                                        sx={{ fontWeight: 700 }}
                                      />
                                      <Chip
                                        label={`Đã bán ${Math.max(0, toNumber(raw.soldQuantity ?? raw.SoldQuantity, 0))}`}
                                        color="warning"
                                        size="small"
                                        variant="outlined"
                                        sx={{ fontWeight: 700 }}
                                      />
                                      <Chip
                                        label={`Tồn kho ${totalStock}`}
                                        color={totalStock > 0 ? "success" : "default"}
                                        size="small"
                                        variant={totalStock > 0 ? "filled" : "outlined"}
                                        sx={{ fontWeight: 700 }}
                                      />
                                      {totalStock <= 0 && (
                                        <Chip
                                          label="Hết hàng - không hiển thị ngoài trang chủ"
                                          color="default"
                                          size="small"
                                          variant="outlined"
                                          sx={{ fontWeight: 700 }}
                                        />
                                      )}
                                    </div>

                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                      <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">Mô tả ngắn</p>
                                      <p className="text-sm leading-relaxed text-slate-700">{raw.shortDescription || "Không có mô tả"}</p>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-end gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                      <button
                                        onClick={() => {
                                          if (productId != null) handleOpenEdit(raw);
                                        }}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                        disabled={productId == null}
                                      >
                                        <EditIcon fontSize="small" />
                                        Chỉnh sửa sản phẩm
                                      </button>

                                      <button
                                        onClick={() => {
                                          if (productId != null) handleDelete(raw);
                                        }}
                                        className="inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                                        disabled={productId == null}
                                      >
                                        <DeleteIcon fontSize="small" />
                                        Xóa sản phẩm
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </Box>
                            </Fade>
                          </Collapse>
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Menu
          anchorEl={anchorEl}
          open={isMenuOpen}
          onClose={handleMenuClose}
          PaperProps={{ style: { boxShadow: "0px 8px 28px rgba(15, 23, 42, 0.12)", borderRadius: 14 } }}
        >
          <MenuItem onClick={handleEditFromMenu}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Chỉnh sửa</ListItemText>
          </MenuItem>

          <MenuItem onClick={handleVariantsFromMenu}>
            <ListItemIcon>
              <ViewModuleIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Xem ProductVariant</ListItemText>
          </MenuItem>

          <MenuItem onClick={handleDetailsFromMenu}>
            <ListItemIcon>
              <VisibilityIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Xem ProductDetails</ListItemText>
          </MenuItem>

          <MenuItem onClick={handleDeleteFromMenu}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText sx={{ color: "error.main" }}>Xóa sản phẩm</ListItemText>
          </MenuItem>
        </Menu>

        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}
          >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
              <div className="sticky top-0 z-10 flex items-start justify-between border-b bg-white p-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">{isEditMode ? "Cập nhật sản phẩm" : "Thêm sản phẩm"}</h2>
                  <p className="text-sm text-slate-500">Nhập thông tin cơ bản của sản phẩm.</p>
                </div>
                <IconButton onClick={() => setIsModalOpen(false)}>
                  <CloseIcon />
                </IconButton>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-800">Tên sản phẩm *</label>
                  <input
                    required
                    className="w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200"
                    value={formData.productName}
                    onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                    placeholder="Ví dụ: Paceward Runner"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-800">Danh mục phụ kiện *</label>
                    <select
                      required
                      className="w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200"
                      value={formData.accessoriesID}
                      onChange={(e) => setFormData({ ...formData, accessoriesID: e.target.value })}
                      disabled={loading || categoryOptions.length === 0}
                    >
                      <option value="" disabled>
                        {categoryOptions.length === 0 ? "Đang tải danh mục..." : "Chọn danh mục"}
                      </option>
                      {categoryOptions.map((c) => (
                        <option key={c.id} value={String(c.id)}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-800">Nhà cung cấp *</label>
                    <select
                      required
                      className="w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200"
                      value={formData.providerID}
                      onChange={(e) => setFormData({ ...formData, providerID: e.target.value })}
                      disabled={loading || providerOptions.length === 0}
                    >
                      <option value="" disabled>
                        {providerOptions.length === 0 ? "Đang tải nhà cung cấp..." : "Chọn nhà cung cấp"}
                      </option>
                      {providerOptions.map((p) => (
                        <option key={p.id} value={String(p.id)}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-800">Trạng thái</label>
                  <select
                    className="w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200"
                    value={String(normalizeStatus(formData.status))}
                    onChange={(e) => setFormData({ ...formData, status: normalizeStatus(e.target.value) })}
                  >
                    <option value={String(PRODUCT_STATUS.ACTIVE)}>Hoạt động</option>
                    <option value={String(PRODUCT_STATUS.INACTIVE)}>Ngừng hoạt động</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-800">Mô tả ngắn</label>
                  <textarea
                    rows={4}
                    className="w-full resize-none rounded-2xl border border-slate-200 bg-white p-3 shadow-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200"
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="Ví dụ: Giày chạy bộ, đế êm, thoáng khí..."
                  />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-3 text-sm font-semibold text-slate-800">Hiển thị ngoài trang chủ</p>
                  <label className="flex items-start gap-3 py-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.isVisibleOnHome}
                      onChange={(e) => setFormData({ ...formData, isVisibleOnHome: e.target.checked })}
                    />
                    <span>Cho phép hiển thị sản phẩm ở các khu vực trang chủ</span>
                  </label>
                  <label className="flex items-start gap-3 py-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.isHot}
                      onChange={(e) => setFormData({ ...formData, isHot: e.target.checked })}
                    />
                    <span>Đánh dấu là hàng hot</span>
                  </label>
                </div>

                <div className="flex justify-end gap-3 border-t pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-2xl px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Hủy
                  </button>

                  <button
                    type="submit"
                    disabled={loading || !canSubmit}
                    className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2 font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <SaveIcon fontSize="small" />
                    {loading ? "Đang lưu..." : "Lưu lại"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}





