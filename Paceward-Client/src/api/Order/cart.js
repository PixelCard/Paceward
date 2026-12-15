import axios from '../../config/axios';

const authConfig = (accessToken) => (
    accessToken
        ? { headers: { Authorization: `Bearer ${accessToken}` }, skipAuthRedirect: true }
        : { skipAuthRedirect: true }
);

export const cartApi = {
    // Lấy toàn bộ giỏ hàng 
    getCart: (accessToken) => {
        return axios.get(`/cart`, authConfig(accessToken)); 
    },

    // 1. Thêm vào giỏ (AddToCart_UC)
    addToCart: (productVariantId, quantity, accessToken, optionalValueId = null) => {
        // Body gửi lên khớp với AddToCartDto
        const payload = { productVariantId, quantity };
        if (optionalValueId != null && Number(optionalValueId) > 0) {
            payload.optionalValueId = Number(optionalValueId);
        }
        return axios.post(`/cart/AddToCart`, payload, authConfig(accessToken));
    },

    // 2. Cập nhật số lượng (UpdateCartItemQuantityUC)
    updateQuantity: (itemId, quantity, accessToken) => {
        // Dùng PATCH theo đúng chuẩn Controller của bạn
        return axios.patch(`/cart/UpdateQuantityCart/${itemId}`, { quantity }, authConfig(accessToken));
    },

    // 3. Tick chọn sản phẩm (ToggleCartItemSelectedUC)
    toggleSelect: (itemId, accessToken) => {
        // Dùng PATCH
        return axios.patch(`/cart/ToggleItemSelected/${itemId}`, null, authConfig(accessToken));
    },

    // 4. Xóa sản phẩm khỏi giỏ (RemoveCartItemUC)
    removeItem: (itemId, accessToken) => {
        // Dùng DELETE
        return axios.delete(`/cart/DeleteItemCart/${itemId}`, authConfig(accessToken));
    }
};

