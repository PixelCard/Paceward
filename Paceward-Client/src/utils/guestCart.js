const GUEST_CART_STORAGE_KEY = 'urbanstep_guest_cart';

const safeParse = (rawValue) => {
  try {
    const parsed = JSON.parse(rawValue || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const getGuestCartItems = () => {
  if (typeof window === 'undefined') return [];
  return safeParse(window.localStorage.getItem(GUEST_CART_STORAGE_KEY));
};

export const saveGuestCartItems = (items) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(
    GUEST_CART_STORAGE_KEY,
    JSON.stringify(Array.isArray(items) ? items : [])
  );
};

export const clearGuestCartItems = () => {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
};

export const buildGuestCartItemKey = (productVariantId, optionalValueId = null) =>
  `${Number(productVariantId) || 0}:${Number(optionalValueId) || 0}`;

