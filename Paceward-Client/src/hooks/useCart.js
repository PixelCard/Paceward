import { useState, useEffect, useCallback, useMemo } from 'react';
import { cartApi } from '../api/Order/cart';
import { customerCheckoutApi } from '../api/Order/customerCheckout';
import { getImagesByVariantId } from '../api/Product/variantImages';
import productVariantsApi from '../api/Product/productVariants';
import { useAuth } from '../Context/AuthProvider';
import useRefreshToken from './useRefreshToken';
import {
  clearGuestCartItems,
  getGuestCartItems,
  saveGuestCartItems,
} from '../utils/guestCart';

const API_HOST = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const IMAGE_PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'>" +
      "<rect width='300' height='300' fill='#F3F4F6'/>" +
      "<rect x='95' y='95' width='110' height='110' rx='12' fill='#E5E7EB'/>" +
      "<text x='150' y='225' text-anchor='middle' font-family='Arial, sans-serif' font-size='18' fill='#9CA3AF'>No Image</text>" +
    "</svg>"
  );

const resolveImageUrl = (url) => {
  if (!url) return '';
  const normalizedUrl = String(url).replace(/\\/g, '/').trim();
  return normalizedUrl.startsWith('http')
    ? normalizedUrl
    : `${API_HOST}/${normalizedUrl.replace(/^\/+/, '')}`;
};

const getNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const getOptionalValueId = (item) => {
  const parsed = getNumber(item?.optionalValueId ?? item?.OptionalValueId, 0);
  return parsed > 0 ? parsed : null;
};

const enrichCartItemsImage = async (items) => {
  const safeItems = Array.isArray(items) ? items : [];
  const variantMetaCache = new Map();
  const variantImageCache = new Map();
  const productVariantIdsCache = new Map();

  const getVariantMeta = async (variantId) => {
    if (variantMetaCache.has(variantId)) return variantMetaCache.get(variantId);
    try {
      const res = await productVariantsApi.getById(variantId);
      const row = res?.data || {};
      const productId = getNumber(row?.productId ?? row?.ProductId ?? row?.productID ?? row?.ProductID, 0);
      const quantity = getNumber(row?.quantity ?? row?.Quantity, 0);
      const meta = { productId, quantity };
      variantMetaCache.set(variantId, meta);
      return meta;
    } catch {
      const meta = { productId: 0, quantity: 0 };
      variantMetaCache.set(variantId, meta);
      return meta;
    }
  };

  const getVariantImages = async (variantId) => {
    if (variantImageCache.has(variantId)) return variantImageCache.get(variantId);
    try {
      const rows = await getImagesByVariantId(variantId);
      const list = Array.isArray(rows) ? rows : [];
      variantImageCache.set(variantId, list);
      return list;
    } catch {
      variantImageCache.set(variantId, []);
      return [];
    }
  };

  const getSiblingVariantIds = async (productId) => {
    if (productVariantIdsCache.has(productId)) return productVariantIdsCache.get(productId);
    try {
      const res = await productVariantsApi.getAll(productId);
      const rows = Array.isArray(res?.data) ? res.data : [];
      const ids = [...new Set(rows.map((row) => getNumber(row?.id ?? row?.variantId ?? row?.variantID, 0)).filter((id) => id > 0))];
      productVariantIdsCache.set(productId, ids);
      return ids;
    } catch {
      productVariantIdsCache.set(productId, []);
      return [];
    }
  };

  const getBestVariantImageUrl = async (variantId) => {
    if (variantId <= 0) return '';

    const pickUrl = (rows) => {
      const first = (Array.isArray(rows) ? rows : []).find(
        (row) => !!resolveImageUrl(row?.url ?? row?.Url ?? row?.path ?? row?.Path ?? '')
      );
      return resolveImageUrl(first?.url ?? first?.Url ?? first?.path ?? first?.Path ?? '');
    };

    const ownRows = await getVariantImages(variantId);
    const ownUrl = pickUrl(ownRows);
    if (ownUrl) return ownUrl;

    const meta = await getVariantMeta(variantId);
    if (meta.productId <= 0) return '';

    const siblingIds = await getSiblingVariantIds(meta.productId);
    for (const siblingId of siblingIds) {
      if (siblingId === variantId) continue;
      const rows = await getVariantImages(siblingId);
      const url = pickUrl(rows);
      if (url) return url;
    }
    return '';
  };

  const enriched = await Promise.all(
    safeItems.map(async (item) => {
      const rawImageUrl =
        item?.imageUrl ??
        item?.ImageUrl ??
        item?.image ??
        item?.Image ??
        '';
      let imageUrl = resolveImageUrl(rawImageUrl);
      const variantId = Number(
        item?.productVariantId ??
        item?.ProductVariantId ??
        item?.variantId ??
        item?.VariantId ??
        0
      );
      let availableStock = getNumber(item?.availableStock ?? item?.AvailableStock, 0);
      if (availableStock <= 0 && variantId > 0) {
        const meta = await getVariantMeta(variantId);
        availableStock = getNumber(meta?.quantity, 0);
      }

      if (!imageUrl && variantId > 0) {
        try {
          imageUrl = await getBestVariantImageUrl(variantId);
        } catch (err) {
          console.error('Khong the lay anh bien the cho cart item:', item?.id, err);
        }
      }

      return {
        ...item,
        optionalValueId: getOptionalValueId(item),
        availableStock,
        imageUrl: imageUrl || IMAGE_PLACEHOLDER,
      };
    })
  );

  return enriched;
};

const useCart = () => {
  const { auth } = useAuth();
  const refresh = useRefreshToken();

  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const isAuthenticated = !!auth?.accessToken || !!auth?.accountId || !!auth?.user;

  const cartSummary = useMemo(() => {
    const selected = (cartItems || []).filter((item) => item.isSelected);
    const subtotal = selected.reduce((sum, item) => {
      const unitPrice = Number(item.unitPrice) || 0;
      const quantity = Number(item.quantity) || 0;
      return sum + unitPrice * quantity;
    }, 0);

    return {
      subtotal,
      discountTotal: 0,
      shippingFee: 0,
      grandTotal: subtotal,
    };
  }, [cartItems]);

  const selectedItems = useMemo(
    () => (cartItems || []).filter((item) => item.isSelected),
    [cartItems]
  );

  const selectedCount = selectedItems.length;

  const getAccessToken = useCallback(async () => {
    if (!isAuthenticated) return '';
    if (auth?.accessToken) return auth.accessToken;
    const refreshed = await refresh();
    return refreshed?.accessToken || '';
  }, [auth?.accessToken, isAuthenticated, refresh]);

  const syncGuestCart = useCallback(async () => {
    const enrichedItems = await enrichCartItemsImage(getGuestCartItems());
    setCartItems(enrichedItems);
    setError(null);
  }, []);

  const fetchCart = useCallback(async () => {
    setIsLoading(true);
    try {
      if (!isAuthenticated) {
        await syncGuestCart();
        return;
      }

      const accessToken = await getAccessToken();
      const response = await cartApi.getCart(accessToken);
      const data = response?.data || {};
      const sourceItems = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data?.Items)
          ? data.Items
          : [];
      const enrichedItems = await enrichCartItemsImage(sourceItems);
      setCartItems(enrichedItems);
      setError(null);
    } catch (err) {
      console.error('Loi khi tai gio hang:', err);
      if (err?.response?.status === 401) {
        setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        return;
      }
      setError('Không thể tải giỏ hàng. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  }, [getAccessToken, isAuthenticated, syncGuestCart]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const updateQuantity = async (itemId, newQuantity) => {
    const currentItem = (cartItems || []).find((item) => item.id === itemId);
    const stock = getNumber(currentItem?.availableStock ?? currentItem?.AvailableStock, 0);
    if (stock > 0) newQuantity = Math.min(newQuantity, stock);
    if (newQuantity < 1) return;

    if (!isAuthenticated) {
      const nextItems = (cartItems || []).map((item) =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      );
      setCartItems(nextItems);
      saveGuestCartItems(nextItems);
      return;
    }

    setCartItems((prev) => prev.map((item) => (item.id === itemId ? { ...item, quantity: newQuantity } : item)));

    try {
      const accessToken = await getAccessToken();
      await cartApi.updateQuantity(itemId, newQuantity, accessToken);
    } catch (err) {
      console.error('Loi cap nhat so luong:', err);
      fetchCart();
    }
  };

  const toggleSelect = async (itemId) => {
    if (!isAuthenticated) {
      const nextItems = (cartItems || []).map((item) =>
        item.id === itemId ? { ...item, isSelected: !item.isSelected } : item
      );
      setCartItems(nextItems);
      saveGuestCartItems(nextItems);
      return;
    }

    setCartItems((prev) => prev.map((item) => (item.id === itemId ? { ...item, isSelected: !item.isSelected } : item)));

    try {
      const accessToken = await getAccessToken();
      await cartApi.toggleSelect(itemId, accessToken);
    } catch (err) {
      console.error('Loi khi tick chon:', err);
      fetchCart();
    }
  };

  const removeItem = async (itemId) => {
    if (!isAuthenticated) {
      const nextItems = (cartItems || []).filter((item) => item.id !== itemId);
      setCartItems(nextItems);
      saveGuestCartItems(nextItems);
      return;
    }

    setCartItems((prev) => prev.filter((item) => item.id !== itemId));

    try {
      const accessToken = await getAccessToken();
      await cartApi.removeItem(itemId, accessToken);
    } catch (err) {
      console.error('Loi khi xoa mon hang:', err);
      fetchCart();
    }
  };

  const addToCart = async () => {
    await syncGuestCart();
    return { success: true };
  };

  const checkoutOrder = useCallback(async (
    paymentCode = 'COD',
    orderNote = '',
    customerVoucherId = null,
    guestInfo = null
  ) => {
    try {
      const accessToken = await getAccessToken();
      const payload = { paymentCode, orderNote, customerVoucherId };

      if (!isAuthenticated) {
        payload.guestName = String(guestInfo?.name || '').trim();
        payload.guestPhone = String(guestInfo?.phone || '').trim();
        payload.guestEmail = String(guestInfo?.email || '').trim();
        payload.guestAddress = String(guestInfo?.address || '').trim();
        payload.guestAddressLine2 = String(guestInfo?.addressLine2 || '').trim();
        payload.guestItems = (selectedItems || []).map((item) => ({
          productVariantId: Number(item.productVariantId || 0),
          optionalValueId: item.optionalValueId != null ? Number(item.optionalValueId) : null,
          quantity: Number(item.quantity || 0),
        }));
      }

      const response = await customerCheckoutApi.checkout(accessToken, payload);

      if (!isAuthenticated) {
        clearGuestCartItems();
        setCartItems([]);
      } else {
        await fetchCart();
      }

      return { success: true, data: response.data };
    } catch (err) {
      const message = err?.response?.data?.message || 'Thanh toán thất bại. Vui lòng thử lại.';
      return { success: false, message, error: err };
    }
  }, [fetchCart, getAccessToken, isAuthenticated, selectedItems]);

  return {
    cartItems,
    selectedItems,
    selectedCount,
    cartSummary,
    isLoading,
    error,
    fetchCart,
    updateQuantity,
    toggleSelect,
    removeItem,
    addToCart,
    checkoutOrder,
    isAuthenticated,
  };
};

export default useCart;
