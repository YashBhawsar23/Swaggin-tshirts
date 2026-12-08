import Product from '../models/productModel.js';

/**
 * Atomically reserves stock across all ordered line items.
 * If any item lacks sufficient stock, previously decremented variants are rolled back.
 */
export async function reserveVariantStock(orderItems) {
  const decremented = [];

  try {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          variants: {
            $elemMatch: {
              _id: item.variantId,
              isActive: true,
              stock: { $gte: item.qty },
            },
          },
        },
        {
          $inc: { 'variants.$.stock': -item.qty },
        },
        { new: true }
      );

      if (!updated) {
        const err = new Error(
          `Insufficient stock or unavailable variant for "${item.name}" (${item.size})`
        );
        err.statusCode = 409;
        throw err;
      }

      decremented.push({
        product: item.product,
        variantId: item.variantId,
        qty: item.qty,
      });
    }
  } catch (error) {
    // Rollback any decrements completed before failure
    for (const entry of decremented) {
      await Product.updateOne(
        { _id: entry.product, 'variants._id': entry.variantId },
        { $inc: { 'variants.$.stock': entry.qty } }
      );
    }
    throw error;
  }
}

/**
 * Restores variant stock for cancelled or failed orders when previously deducted.
 */
export async function restoreVariantStock(orderItems) {
  for (const item of orderItems) {
    await Product.updateOne(
      { _id: item.product, 'variants._id': item.variantId },
      { $inc: { 'variants.$.stock': item.qty } }
    );
  }
}
