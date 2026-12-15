import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Box, Button, CircularProgress, Fade, IconButton, TextField, Tooltip } from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  AttachMoney as PriceIcon,
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  Description as DescriptionIcon,
  Image as ImageIcon,
  Menu as MenuIcon,
  Sort as SortIcon,
  Tune as OptionValueIcon,
} from "@mui/icons-material";

import Sidebar from "../../../../components/navigation/Sidebar";
import useVariantImages from "../../../../hooks/useVariantImages";
import notify from "../../../../utils/notify";

const API_HOST = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const parsePositiveInt = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

const getImageOptionalValueId = (image) => Number(image?.optionalValueId ?? image?.OptionalValueId ?? 0);

const VariantImagesPage = () => {
  const { variantId: routeVariantId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("products");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [description, setDescription] = useState("");

  const {
    images,
    loading,
    error,
    fetchSharedImagesByOptionValue,
    uploadSharedImage,
    removeSharedImage,
  } = useVariantImages();

  const numericVariantId = useMemo(() => parsePositiveInt(routeVariantId), [routeVariantId]);
  const from = searchParams.get("from");
  const optionalValueId = useMemo(
    () => parsePositiveInt(searchParams.get("optionalValueId")),
    [searchParams]
  );
  const isValidContext = numericVariantId > 0 && optionalValueId > 0 && from === "option-values";
  const guardNotifiedRef = useRef(false);

  const contextQuery = useMemo(() => {
    const params = new URLSearchParams();
    params.set("from", "option-values");
    params.set("optionalValueId", String(optionalValueId));
    return params.toString();
  }, [optionalValueId]);

  const filteredImages = useMemo(
    () =>
      (images || []).filter(
        (img) => getImageOptionalValueId(img) === optionalValueId
      ),
    [images, optionalValueId]
  );

  useEffect(() => {
    if (isValidContext) return;
    if (guardNotifiedRef.current) return;

    guardNotifiedRef.current = true;
    notify.failed("Chi duoc vao trang anh tu danh sach OptionValue.");

    if (numericVariantId > 0) {
      navigate(`/variants/${numericVariantId}/option-values`, { replace: true });
      return;
    }

    navigate("/product-variants", { replace: true });
  }, [isValidContext, navigate, numericVariantId]);

  useEffect(() => {
    if (!isValidContext) return;
    fetchSharedImagesByOptionValue(numericVariantId, optionalValueId);
  }, [fetchSharedImagesByOptionValue, isValidContext, numericVariantId, optionalValueId]);

  useEffect(() => {
    if (!filteredImages || filteredImages.length === 0) {
      setSortOrder(1);
      return;
    }
    const maxSort = Math.max(...filteredImages.map((img) => Number(img?.sortOrder ?? 0)));
    setSortOrder(Number.isFinite(maxSort) ? maxSort + 1 : 1);
  }, [filteredImages]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    if (!description) {
      setDescription(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !isValidContext) return;

    const finalDescription =
      description.trim() === ""
        ? `Anh OptionValue #${optionalValueId} - ${new Date().toLocaleString("vi-VN")}`
        : description.trim();

    const payload = {
      variantId: numericVariantId,
      optionalValueId,
      imageFile: selectedFile,
      sortOrder,
      descriptionImg: finalDescription,
    };

    const result = await uploadSharedImage(payload);
    if (!result?.success) return;

    setSelectedFile(null);
    setPreviewUrl("");
    setDescription("");
  };

  if (!isValidContext) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        basePath="/admin-dashboard"
      />

      <main className="flex-1 w-full p-6 transition-all duration-300">
        <Box sx={{ display: { xs: "block", lg: "none" }, mb: 2 }}>
          <IconButton onClick={() => setIsMobileOpen(true)}>
            <MenuIcon />
          </IconButton>
        </Box>

        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <button
                onClick={() => navigate(`/variants/${numericVariantId}/option-values`)}
                className="flex items-center text-gray-500 hover:text-indigo-600 mb-2 transition-colors font-medium text-sm group"
              >
                <ArrowBackIcon fontSize="small" className="mr-1 group-hover:-translate-x-1 transition-transform" />
                Quay lai danh sach OptionValue
              </button>

              <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Quan ly thu vien anh dung chung theo mau</h1>
              <p className="text-gray-500 mt-1">
                Variant <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">#{numericVariantId}</span>
                {" - "}
                OptionValue{" "}
                <span className="font-mono font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded">
                  #{optionalValueId}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate(`/variants/${numericVariantId}/price-manager?${contextQuery}`)}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-50 transition"
              >
                <PriceIcon sx={{ fontSize: 18 }} />
                Gia
              </button>

              <button
                type="button"
                onClick={() => navigate(`/variants/${numericVariantId}/option-values`)}
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-200 bg-white px-3 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-50 transition"
              >
                <OptionValueIcon sx={{ fontSize: 18 }} />
                OptionValue
              </button>
            </div>
          </div>

          {error && (
            <Fade in>
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r shadow-sm">
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            </Fade>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 sticky top-6 transition-all hover:shadow-2xl">
                <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                  <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                    <UploadIcon />
                  </div>
                  <h3 className="font-bold text-lg text-gray-800">Them anh moi cho OptionValue</h3>
                </div>

                <div className="space-y-5">
                  <div className="relative group">
                    <div
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 cursor-pointer ${
                        previewUrl
                          ? "border-indigo-300 bg-indigo-50/30"
                          : "border-gray-300 hover:border-indigo-400 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="file"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        accept="image/*"
                        onChange={handleFileChange}
                      />

                      {previewUrl ? (
                        <div className="relative">
                          <img src={previewUrl} alt="Preview" className="h-48 mx-auto object-contain rounded-lg shadow-sm" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                            <span className="text-white text-sm font-medium">Click de doi anh</span>
                          </div>
                        </div>
                      ) : (
                        <div className="py-6">
                          <div className="mx-auto w-12 h-12 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <ImageIcon />
                          </div>
                          <p className="text-sm font-medium text-gray-700">Click hoac keo tha anh vao day</p>
                          <p className="text-xs text-gray-400 mt-1">Ho tro: JPG, PNG, WEBP</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-end gap-3">
                    <SortIcon className="text-gray-400 mb-2" />
                    <TextField
                      label="Thu tu hien thi"
                      type="number"
                      fullWidth
                      variant="standard"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(parsePositiveInt(e.target.value))}
                      helperText="Tu dong tang theo OptionValue hien tai, co the sua"
                    />
                  </div>

                  <div className="flex items-end gap-3">
                    <DescriptionIcon className="text-gray-400 mb-2" />
                    <TextField
                      label="Mo ta / Alt text"
                      fullWidth
                      variant="standard"
                      multiline
                      maxRows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="De trong se tu sinh"
                    />
                  </div>

                  <Button
                    variant="contained"
                    fullWidth
                    onClick={handleUpload}
                    disabled={loading || !selectedFile}
                    className={`${
                      loading || !selectedFile
                        ? "bg-gray-300"
                        : "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-lg hover:shadow-indigo-500/30"
                    } py-3 rounded-xl font-bold transition-all transform active:scale-95`}
                    size="large"
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : "Tai len ngay"}
                  </Button>
                </div>
              </div>
            </div>

            <div className="xl:col-span-2">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 min-h-[600px]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                    <ImageIcon className="text-teal-500" />
                    Danh sach anh dung chung cua OptionValue #{optionalValueId}
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                      {filteredImages.length}
                    </span>
                  </h3>
                </div>

                {loading && filteredImages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64">
                    <CircularProgress size={40} className="text-indigo-600 mb-4" />
                    <p className="text-gray-400">Dang tai thu vien...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredImages.map((img) => {
                      const rawUrl = String(img?.url || "");
                      const imageUrl = rawUrl.startsWith("http")
                        ? rawUrl
                        : `${API_HOST}/${rawUrl.replace(/^\/+/, "")}`;

                      return (
                        <div
                          key={img.id}
                          className="group relative bg-gray-50 rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-xl hover:border-indigo-200 transition-all duration-300"
                        >
                          <div className="h-48 overflow-hidden relative cursor-pointer">
                            <img
                              src={imageUrl}
                              alt={img.descriptionImg || "Variant image"}
                              className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                              onError={(e) => {
                                e.currentTarget.src = "https://via.placeholder.com/400x300?text=Error";
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                              <p className="text-white text-sm font-medium truncate">{img.descriptionImg || "Khong co ten"}</p>
                            </div>
                          </div>

                          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md shadow-sm border border-gray-100">
                            <span className="text-xs font-bold text-gray-700 flex items-center gap-1">
                              <SortIcon style={{ fontSize: 12 }} /> {img.sortOrder}
                            </span>
                          </div>

                          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transform translate-y-[-10px] group-hover:translate-y-0 transition-all duration-300">
                            <Tooltip title="Xoa anh" arrow placement="left">
                              <IconButton
                                size="small"
                                className="bg-white hover:bg-red-50 text-red-500 shadow-md hover:text-red-600"
                                onClick={() =>
                                  removeSharedImage(img.id, {
                                    variantId: numericVariantId,
                                    optionalValueId,
                                  })
                                }
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </div>

                          <div className="p-3 bg-white border-t border-gray-100">
                            <p className="text-xs text-gray-400 truncate font-mono">
                              {(rawUrl.split("/").pop() || "").trim() || "unknown-file"}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    {!loading && filteredImages.length === 0 && (
                      <div className="col-span-full py-16 text-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50">
                        <ImageIcon style={{ fontSize: 60 }} className="text-gray-300 mb-3" />
                        <p className="text-gray-500 font-medium">Chua co anh nao cho mau nay.</p>
                        <p className="text-gray-400 text-sm">Hay tai len anh dau tien o form ben trai.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default VariantImagesPage;

