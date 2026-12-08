import { useSelector } from 'react-redux';
import ProductImage from './ProductImage';
import { resolveProductCardImages } from '../config/imageConfig';
import { formatINR } from '../utils/currency';

const CheckoutSummarySidebar = () => {
  const {
    cartItems,
    itemsPricePaise,
    shippingPricePaise,
    codFeePaise,
    totalPricePaise,
  } = useSelector((state) => state.cart);

  return (
    <aside className='border border-[#E5E5E5] bg-white p-6 space-y-5 lg:sticky lg:top-28'>
      <h2 className='font-display text-base font-bold uppercase tracking-wider text-[#171717]'>
        Bag Summary ({cartItems.reduce((a, c) => a + c.qty, 0)})
      </h2>

      {cartItems.length > 0 && (
        <div className='divide-y divide-[#E5E5E5] border-y border-[#E5E5E5] max-h-64 overflow-y-auto'>
          {cartItems.map((item) => (
            <div
              key={`${item.productId}-${item.variantId}`}
              className='flex items-center gap-3 py-3'
            >
              <div className='w-12 aspect-[2/3] shrink-0 overflow-hidden border border-[#E5E5E5] bg-[#ECE9E2]'>
                <ProductImage
                  image={
                    item.image && !item.image.endsWith('.svg')
                      ? {
                          src: item.image,
                          alt: item.name,
                          objectPosition: 'center top',
                        }
                      : resolveProductCardImages({
                          slug: item.slug,
                          name: item.name,
                        }).primary
                  }
                  compact
                  fallbackLabel='TEE'
                />
              </div>
              <div className='min-w-0 flex-1'>
                <p className='truncate text-xs font-semibold text-[#171717]'>
                  {item.name}
                </p>
                <p className='text-[11px] text-[#737373]'>
                  Size {item.size} · Qty {item.qty}
                </p>
              </div>
              <p className='text-xs font-semibold text-[#171717]'>
                {formatINR(item.unitPricePaise * item.qty)}
              </p>
            </div>
          ))}
        </div>
      )}

      <dl className='space-y-2.5 text-sm'>
        <div className='flex justify-between'>
          <dt className='text-[#737373]'>Subtotal</dt>
          <dd className='font-medium text-[#171717]'>
            {formatINR(itemsPricePaise)}
          </dd>
        </div>
        <div className='flex justify-between'>
          <dt className='text-[#737373]'>Shipping</dt>
          <dd className='font-medium text-[#171717]'>
            {shippingPricePaise === 0 ? 'FREE' : formatINR(shippingPricePaise)}
          </dd>
        </div>
        {codFeePaise > 0 && (
          <div className='flex justify-between'>
            <dt className='text-[#737373]'>COD Fee</dt>
            <dd className='font-medium text-[#171717]'>
              {formatINR(codFeePaise)}
            </dd>
          </div>
        )}
        <div className='flex justify-between border-t border-[#E5E5E5] pt-3 text-base font-bold text-[#171717]'>
          <dt>Total (INR)</dt>
          <dd>{formatINR(totalPricePaise)}</dd>
        </div>
      </dl>
    </aside>
  );
};

export default CheckoutSummarySidebar;
