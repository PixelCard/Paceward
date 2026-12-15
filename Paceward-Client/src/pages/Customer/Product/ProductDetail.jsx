import React from "react";
import { motion } from "framer-motion";
import Header from "../../../components/home/header";
import Footer from "../../../components/home/Footer";
import NotifyMessage from "../../../components/notification/NotifyMessage";
import { reviewApi } from "../../../api/Review/reviews";
import { productQuestionApi } from "../../../api/Product/productQuestions";
import { useAuth } from "../../../Context/AuthProvider";
import useRefreshToken from "../../../hooks/useRefreshToken";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import VerifiedIcon from "@mui/icons-material/Verified";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import CategoryIcon from "@mui/icons-material/Category";
import StorefrontIcon from "@mui/icons-material/Storefront";
import TuneIcon from "@mui/icons-material/Tune";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import useProductDetailLogic, {
  money,
  getNumber,
  getVariantId,
  getVariantQuantity
} from "../../../hooks/useProductDetail";

const PRODUCT_IMAGE_PLACEHOLDER = "https://via.placeholder.com/900x900?text=No+Image";
const MIN_QTY = 1;
const MAX_QTY = 3;

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const slideUpItem = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" } }
};

export default function CustomerProductDetail() {
  const { auth } = useAuth();
  const refresh = useRefreshToken();
  const {
    navigate,
    productsLoading,
    product,
    productName,
    shortDescription,
    categoryName,
    providerName,
    variants,
    activeVariant,
    activeVariantName,
    variantStock,
    optionGroups,
    selectedByGroup,
    activeVariantOptionValueIds,
    finalPrice,
    oldPrice,
    savingsAmount,
    hasRankDiscount,
    rankMeta,
    images,
    activeImage,
    quantity,
    screenError,
    notice,
    canBuy,
    setNotice,
    setScreenError,
    setActiveVariant,
    setActiveImage,
    handleSelectOption,
    updateQty,
    handleAddToCart,
    handleBuyNow,
    resolveImageUrl
  } = useProductDetailLogic();

  const [reviews, setReviews] = React.useState([]);
  const [questionThread, setQuestionThread] = React.useState(null);
  const [questionText, setQuestionText] = React.useState("");
  const [questionError, setQuestionError] = React.useState("");
  const [questionLoading, setQuestionLoading] = React.useState(false);

  const getImageRawUrl = (img) => img?.url ?? img?.Url ?? "";
  const getImageId = (img) => getNumber(img?.id ?? img?.Id, 0);
  const activeImageUrl = resolveImageUrl(getImageRawUrl(activeImage));
  const activeImageId = getImageId(activeImage);
  const currentProductId = Number(product?.productID ?? product?.ProductID ?? 0);

  const getAccessToken = async () => auth?.accessToken || (await refresh())?.accessToken || "";

  React.useEffect(() => {
    let isMounted = true;
    if (currentProductId <= 0) {
      setReviews([]);
      return;
    }

    const run = async () => {
      try {
        const res = await reviewApi.getByProduct(currentProductId);
        if (!isMounted) return;
        setReviews(Array.isArray(res?.data) ? res.data : []);
      } catch {
        if (!isMounted) return;
        setReviews([]);
      }
    };

    run();
    return () => {
      isMounted = false;
    };
  }, [currentProductId]);

  React.useEffect(() => {
    let isMounted = true;
    if (currentProductId <= 0 || !auth?.accessToken) {
      setQuestionThread(null);
      return;
    }

    const run = async () => {
      try {
        const accessToken = await getAccessToken();
        const res = await productQuestionApi.getByProduct(currentProductId, accessToken);
        if (!isMounted) return;
        setQuestionThread(res?.data || null);
      } catch {
        if (!isMounted) return;
        setQuestionThread(null);
      }
    };

    run();
    return () => {
      isMounted = false;
    };
  }, [auth?.accessToken, currentProductId]);

  const submitQuestion = async () => {
    const content = String(questionText || "").trim();
    if (!auth?.accessToken) {
      navigate("/login");
      return;
    }

    if (!content) {
      setQuestionError("Vui lòng nhập nội dung tin nhắn.");
      return;
    }

    setQuestionLoading(true);
    setQuestionError("");
    try {
      const accessToken = await getAccessToken();
      await productQuestionApi.create({ productId: currentProductId, content }, accessToken);
      const res = await productQuestionApi.getByProduct(currentProductId, accessToken);
      setQuestionThread(res?.data || null);
      setQuestionText("");
      setNotice("Đã gửi tin nhắn. Shop sẽ phản hồi sớm.");
    } catch (err) {
      setQuestionError(err?.response?.data?.message || "Không thể gửi tin nhắn.");
    } finally {
      setQuestionLoading(false);
    }
  };

  if (productsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4 text-gray-400">
          <svg className="h-8 w-8 animate-spin text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm font-medium">Đang tải sản phẩm...</span>
        </div>
      </div>
    );
  }

  if (!product) {
    return <div className="flex min-h-screen items-center justify-center bg-gray-50 text-gray-500">Không tìm thấy sản phẩm.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Header />
      <NotifyMessage message={notice} type="success" onShown={() => setNotice("")} dedupeKey={`notice:${notice}`} />
      <NotifyMessage message={screenError} type="error" onShown={() => setScreenError("")} dedupeKey={`screen-error:${screenError}`} />

      <motion.main variants={staggerContainer} initial="hidden" animate="show" className="mx-auto w-full max-w-7xl px-6 py-10">
        <motion.nav variants={slideUpItem} className="mb-8 flex items-center gap-2 text-sm font-medium text-gray-500">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-3 text-gray-500 hover:text-gray-900">
            <ArrowBackIosNewIcon sx={{ fontSize: 14 }} className="mr-1" /> Quay lại
          </Button>
          <span>/</span>
          <span className="text-gray-900">{productName}</span>
        </motion.nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <motion.section variants={slideUpItem} className="space-y-4 lg:col-span-4">
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="relative flex aspect-square items-center justify-center bg-gray-50 p-6">
                <Button variant="outline" size="icon" className="absolute right-4 top-4 rounded-xl border-gray-200 bg-white text-gray-500">
                  <FavoriteBorderIcon fontSize="small" />
                </Button>
                <img
                  src={activeImage ? activeImageUrl : PRODUCT_IMAGE_PLACEHOLDER}
                  alt={productName}
                  className="h-full w-full object-contain mix-blend-multiply"
                  onError={(e) => { e.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER; }}
                />
              </div>

              <div className="flex gap-3 overflow-x-auto border-t border-gray-100 bg-white p-6">
                {images.length === 0 && <span className="text-sm text-gray-400">Không có ảnh phụ</span>}
                {images.map((img, idx) => {
                  const thumbUrl = resolveImageUrl(getImageRawUrl(img));
                  const thumbId = getImageId(img);
                  const isActive = activeImageUrl ? thumbUrl === activeImageUrl : activeImageId > 0 && thumbId === activeImageId;

                  return (
                    <button
                      key={`${thumbId}-${idx}`}
                      onClick={() => setActiveImage(img)}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border bg-gray-50 ${isActive ? "border-blue-600 ring-1 ring-blue-600" : "border-gray-200 hover:border-gray-300"}`}
                    >
                      <img src={thumbUrl} alt={productName} className="h-full w-full object-cover mix-blend-multiply" />
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.section>

          <motion.section variants={slideUpItem} className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h1 className="text-2xl font-bold leading-tight text-gray-900">{productName}</h1>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">{shortDescription}</p>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-gray-500"><CategoryIcon fontSize="small" /> Danh mục</p>
                  <p className="mt-1 font-semibold text-gray-900">{categoryName}</p>
                </div>
                <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-gray-500"><StorefrontIcon fontSize="small" /> Nhà cung cấp</p>
                  <p className="mt-1 font-semibold text-gray-900">{providerName}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-gray-900">Chọn phân loại</h2>
                <Badge variant="secondary" className="pointer-events-none bg-gray-100 text-gray-600">{variants.length} mẫu</Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                {variants.map((v) => {
                  const vid = getVariantId(v);
                  const stock = getVariantQuantity(v);
                  const outOfStock = stock <= 0;
                  const isActive = getVariantId(activeVariant) === vid;

                  return (
                    <button
                      key={vid}
                      onClick={() => setActiveVariant(v)}
                      className={`rounded-lg border p-3 text-left ${isActive ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600" : outOfStock ? "border-gray-200 bg-gray-50 opacity-60" : "border-gray-200 bg-white hover:border-gray-300"}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${isActive ? "bg-blue-600" : outOfStock ? "bg-red-500" : "bg-green-500"}`} />
                        <p className="truncate text-sm font-semibold text-gray-900">{v?.variantName || `Biến thể #${vid}`}</p>
                      </div>
                      <p className={`mt-1 text-xs font-medium ${outOfStock ? "text-red-600" : "text-gray-500"}`}>{outOfStock ? "Hết hàng" : `Kho: ${stock}`}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <TuneIcon fontSize="small" className="text-blue-600" />
                <h2 className="text-base font-semibold text-gray-900">Tùy chọn thêm</h2>
              </div>

              {optionGroups.length === 0 ? (
                <p className="text-sm text-gray-500">Phân loại này chưa có tùy chọn thêm.</p>
              ) : (
                <div className="space-y-5">
                  {optionGroups.map((group) => (
                    <div key={group.optionTypeId}>
                      <p className="mb-2 text-sm font-medium text-gray-700">{group.label}</p>
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((item) => {
                          const active = selectedByGroup[group.optionTypeId] === item.id;
                          const disabled = !activeVariantOptionValueIds.has(item.id);
                          return (
                            <Button
                              key={item.id}
                              variant="outline"
                              disabled={disabled}
                              onClick={() => handleSelectOption(group.optionTypeId, item.id)}
                              className={active ? "border-blue-600 bg-blue-50 text-blue-700" : disabled ? "bg-gray-50 text-gray-400" : "text-gray-700"}
                            >
                              <span>{item.text}</span>
                              {item.price > 0 && <span className="ml-1 rounded-md border border-gray-200 bg-white px-1.5 py-0.5 text-xs font-semibold text-gray-600">+{money(item.price)}</span>}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.section>

          <motion.aside variants={slideUpItem} className="lg:col-span-3">
            <div className="sticky top-24 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-6 rounded-lg border border-blue-100 bg-blue-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Đang chọn</p>
                <p className="mt-1 text-sm font-bold text-gray-900">{activeVariantName}</p>
              </div>

              <p className="mb-1 text-sm font-medium text-gray-500">Giá sản phẩm</p>
              <div className="min-h-[48px] text-3xl font-bold leading-tight text-gray-900">{money(finalPrice)}</div>
              <div className="mt-1 min-h-[24px] text-sm font-medium text-gray-400">
                {oldPrice ? <span className="line-through">{money(oldPrice)}</span> : <span className="invisible">{money(finalPrice)}</span>}
              </div>
              <div className="mt-2 min-h-[28px]">
                {savingsAmount > 0 ? (
                  <Badge variant="outline" className="pointer-events-none border-green-200 bg-green-50 text-green-700">
                    Tiết kiệm {money(savingsAmount)}
                  </Badge>
                ) : (
                  <span className="invisible inline-flex rounded-md border border-green-200 bg-green-50 px-2 py-0.5 text-sm font-medium text-green-700">Tiết kiệm 0đ</span>
                )}
              </div>
              <div className="mt-2 min-h-[20px]">
                {hasRankDiscount && rankMeta.appliedRank !== "Standard" && (
                  <p className="text-xs font-medium text-blue-600">Ưu đãi hạng {rankMeta.appliedRank}: -{Math.round(rankMeta.discountRate * 100)}%</p>
                )}
              </div>

              <div className="my-6 border-t border-gray-100 pt-6">
                <div className="mb-6 flex flex-col">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Số lượng</span>
                    {variantStock > 0 && variantStock <= 5 && (
                      <span className="text-xs font-semibold text-red-500">Chỉ còn {variantStock} sản phẩm</span>
                    )}
                  </div>
                  <div className="inline-flex h-10 w-fit items-center overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <Button variant="ghost" size="icon" onClick={() => updateQty(quantity - 1)} disabled={quantity <= MIN_QTY || variantStock === 0} className="h-full w-10 rounded-none text-gray-500">-</Button>
                    <input value={quantity} onChange={(e) => updateQty(e.target.value)} readOnly={variantStock === 0} className="w-12 border-x border-gray-200 text-center text-sm font-medium text-gray-900 outline-none disabled:bg-gray-50 disabled:text-gray-400" />
                    <Button variant="ghost" size="icon" onClick={() => updateQty(quantity + 1)} disabled={quantity >= Math.min(MAX_QTY, variantStock) || variantStock === 0} className="h-full w-10 rounded-none text-gray-500">+</Button>
                  </div>
                </div>

                <Button size="lg" onClick={handleAddToCart} disabled={!canBuy} className="mb-3 w-full gap-2 bg-blue-600 font-semibold text-white hover:bg-blue-700">
                  <ShoppingCartCheckoutIcon fontSize="small" /> Thêm vào giỏ hàng
                </Button>

                <Button size="lg" variant="outline" onClick={handleBuyNow} disabled={!canBuy} className="w-full gap-2 border-gray-200 bg-white font-semibold text-gray-900 hover:bg-gray-50">
                  <ShoppingBagIcon fontSize="small" /> Mua ngay
                </Button>
              </div>

              <div className="mt-6 space-y-3 border-t border-gray-100 pt-6 text-sm">
                <div className="flex items-center gap-2 text-gray-600"><LocalShippingIcon fontSize="small" className="text-gray-400" /> Miễn phí vận chuyển nội thành</div>
                <div className="flex items-center gap-2 text-gray-600"><VerifiedIcon fontSize="small" className="text-gray-400" /> Hàng chính hãng, đủ bảo hành</div>
                <div className="flex items-center gap-2 text-gray-600"><AutorenewIcon fontSize="small" className="text-gray-400" /> Đổi trả trong 7 ngày nếu lỗi</div>
                <div className="flex items-center gap-2 text-gray-600"><Inventory2Icon fontSize="small" className="text-gray-400" /> Giới hạn tối đa {MAX_QTY} món/lần</div>
              </div>
            </div>
          </motion.aside>
        </div>

        <motion.section variants={slideUpItem} className="mt-10">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">Đánh giá sản phẩm</h2>
            <p className="mt-1 text-sm text-gray-500">Ý kiến từ những khách hàng đã mua sản phẩm này.</p>
            <div className="mt-6 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-gray-500">Chưa có đánh giá nào cho sản phẩm này.</p>
              ) : (
                reviews.map((review) => (
                  <div key={review.productReviewId} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-gray-900">{review.customerName}</p>
                      <p className="text-xs text-gray-500">{new Date(review.createdAtUtc).toLocaleString("vi-VN")}</p>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-amber-600">{"★".repeat(Number(review.rating || 0))}</p>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.section>

        <motion.section variants={slideUpItem} className="mt-10">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">Hỏi đáp sản phẩm</h2>
            <p className="mt-1 text-sm text-gray-500">Mỗi sản phẩm có một đoạn chat riêng giữa bạn và shop.</p>

            <div className="mt-5 space-y-3">
              <textarea
                value={questionText}
                onChange={(event) => setQuestionText(event.target.value)}
                placeholder="Nhập tin nhắn của bạn về sản phẩm..."
                className="min-h-28 w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-blue-500 focus:outline-none"
              />
              {questionError && <p className="text-sm font-medium text-red-600">{questionError}</p>}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={submitQuestion}
                  disabled={questionLoading}
                  className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {questionLoading ? "Đang gửi..." : "Gửi tin nhắn"}
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {!(questionThread?.messages?.length > 0) ? (
                <p className="text-sm text-gray-500">Chưa có tin nhắn nào cho sản phẩm này.</p>
              ) : (
                questionThread.messages.map((item) => {
                  const isCustomer = Number(item.senderType) === 1;
                  return (
                    <div key={item.productQuestionMessageId} className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${isCustomer ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"}`}>
                        <p className="text-xs font-semibold opacity-80">
                          {isCustomer ? "Bạn" : "Shop"} • {new Date(item.createdAtUtc).toLocaleString("vi-VN")}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{item.content}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </motion.section>
      </motion.main>

      <Footer />
    </div>
  );
}
