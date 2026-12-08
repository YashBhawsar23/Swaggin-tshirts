import { getStoreConfig } from '../config/storeConfig.js';

export function calcPrices(orderItems, paymentMethod = 'Razorpay') {
  const config = getStoreConfig();

  const itemsPricePaise = orderItems.reduce((acc, item) => {
    const unit = Math.round(Number(item.unitPricePaise || 0));
    const qty = Math.round(Number(item.qty || 0));
    return acc + unit * qty;
  }, 0);

  const shippingPricePaise =
    itemsPricePaise === 0
      ? 0
      : itemsPricePaise >= config.shipping.freeShippingThresholdPaise
        ? 0
        : config.shipping.standardShippingPaise;

  const codFeePaise =
    paymentMethod === 'COD' && config.shipping.enableCod
      ? config.shipping.codFeePaise
      : 0;

  const discountPaise = 0;
  const totalPricePaise = Math.max(
    0,
    itemsPricePaise + shippingPricePaise + codFeePaise - discountPaise
  );

  return {
    itemsPricePaise,
    shippingPricePaise,
    codFeePaise,
    discountPaise,
    totalPricePaise,
    currency: 'INR',
  };
}
