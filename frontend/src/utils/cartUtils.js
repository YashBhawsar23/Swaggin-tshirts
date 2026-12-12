export const DEFAULT_SHIPPING_PAISE = 0; // Free shipping on all orders
export const DEFAULT_FREE_SHIPPING_THRESHOLD_PAISE = 0; // ₹0 threshold
export const DEFAULT_COD_FEE_PAISE = 4900; // ₹49

export const updateCart = (state, shippingConfig = {}) => {
  const standardShipping =
    shippingConfig.standardShippingPaise ?? DEFAULT_SHIPPING_PAISE;
  const freeThreshold =
    shippingConfig.freeShippingThresholdPaise ??
    DEFAULT_FREE_SHIPPING_THRESHOLD_PAISE;
  const codFee =
    state.paymentMethod === 'COD' && shippingConfig.enableCod
      ? shippingConfig.codFeePaise ?? DEFAULT_COD_FEE_PAISE
      : 0;

  const itemsPricePaise = state.cartItems.reduce(
    (acc, item) =>
      acc + Math.round(Number(item.unitPricePaise || 0)) * Number(item.qty || 0),
    0
  );

  const shippingPricePaise =
    itemsPricePaise === 0
      ? 0
      : itemsPricePaise >= freeThreshold
        ? 0
        : standardShipping;

  const totalPricePaise = itemsPricePaise + shippingPricePaise + codFee;

  state.itemsPricePaise = itemsPricePaise;
  state.shippingPricePaise = shippingPricePaise;
  state.codFeePaise = codFee;
  state.totalPricePaise = totalPricePaise;

  localStorage.setItem('swaggin_cart', JSON.stringify(state));
  return state;
};
