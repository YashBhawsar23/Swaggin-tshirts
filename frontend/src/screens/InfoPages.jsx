import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck, ShieldCheck, Ruler } from 'lucide-react';
import Meta from '../components/Meta';
import Message from '../components/Message';
import { SizeChartTable } from '../components/SizeGuideModal';

export const AboutScreen = () => (
  <div className='mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8'>
    <Meta
      title='About Us | SWAGGIN'
      description='Swaggin is a direct-to-consumer Indian streetwear brand built around disciplined drops and oversized silhouettes.'
      canonicalPath='/about'
    />
    <div className='grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start'>
      <div className='lg:col-span-7 space-y-6'>
        <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
          About Swaggin
        </p>
        <h1 className='font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#171717]'>
          WEAR YOUR VIBE.
        </h1>
        <div className='space-y-4 text-base text-[#737373] leading-relaxed'>
          <p>
            Swaggin is an independent direct-to-consumer Indian streetwear
            label focused on clean silhouettes, heavyweight comfort, and honest
            pricing.
          </p>
          <p>
            We launch in disciplined, small-batch drops rather than endless
            seasonal catalogs. Drop 001 introduces five oversized T-shirts
            engineered around one refined drop-shoulder fit.
          </p>
        </div>
        <div className='pt-2'>
          <Link
            to='/shop'
            className='inline-flex items-center gap-2 bg-[#171717] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
          >
            Explore Drop 001
            <ArrowRight className='h-4 w-4' />
          </Link>
        </div>
      </div>

      <div className='lg:col-span-5 grid grid-cols-1 gap-4'>
        <div className='border border-[#E5E5E5] bg-white p-6 space-y-2'>
          <p className='text-[11px] font-semibold uppercase tracking-[0.16em] text-[#737373]'>
            01 / Silhouette
          </p>
          <h2 className='font-display text-lg font-bold uppercase text-[#171717]'>
            240 GSM Boxy Cut
          </h2>
          <p className='text-sm text-[#737373]'>
            Engineered for structured drop-shoulder drape and breathable everyday
            wear across Indian weather.
          </p>
        </div>
        <div className='border border-[#E5E5E5] bg-white p-6 space-y-2'>
          <p className='text-[11px] font-semibold uppercase tracking-[0.16em] text-[#737373]'>
            02 / Release Cadence
          </p>
          <h2 className='font-display text-lg font-bold uppercase text-[#171717]'>
            Focused Five-Piece Drops
          </h2>
          <p className='text-sm text-[#737373]'>
            No filler SKUs. Every graphic and colourway in Drop 001 is curated
            to stand alone.
          </p>
        </div>
      </div>
    </div>
  </div>
);

export const ContactScreen = () => (
  <div className='mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8'>
    <Meta title='Contact Us | SWAGGIN' canonicalPath='/contact' />
    <div className='border-b border-[#E5E5E5] pb-6'>
      <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
        Support
      </p>
      <h1 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
        CONTACT US
      </h1>
    </div>

    <div className='mt-8 grid grid-cols-1 gap-6 md:grid-cols-2'>
      <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
        <PackageCheck className='h-5 w-5 text-[#171717]' strokeWidth={1.6} />
        <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
          Order Self-Service
        </h2>
        <p className='text-sm text-[#737373] leading-relaxed'>
          Check live fulfilment status, courier tracking numbers, cancel
          unshipped orders, or submit a return request directly from your order
          history.
        </p>
        <Link
          to='/profile'
          className='inline-flex items-center gap-2 bg-[#171717] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]'
        >
          Go to My Orders
          <ArrowRight className='h-3.5 w-3.5' />
        </Link>
      </div>

      <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
        <ShieldCheck className='h-5 w-5 text-[#171717]' strokeWidth={1.6} />
        <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
          Brand Support Details
        </h2>
        <Message variant='info'>
          Official brand support email, customer service hours, and registered
          business address will be published here once finalized by the Swaggin
          team.
        </Message>
      </div>
    </div>
  </div>
);

export const SizeGuideScreen = () => (
  <div className='mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-8'>
    <Meta title='Size Guide | SWAGGIN' canonicalPath='/size-guide' />
    <div className='border-b border-[#E5E5E5] pb-6'>
      <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
        Fit Reference
      </p>
      <h1 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
        OVERSIZED TEE SIZE GUIDE
      </h1>
    </div>

    <div className='grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start'>
      <div className='lg:col-span-4 border border-[#E5E5E5] bg-white p-6 space-y-4'>
        <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]'>
          <Ruler className='h-4 w-4' />
          How to Measure
        </div>
        <ul className='space-y-3 text-xs text-[#737373] leading-relaxed'>
          <li>
            <strong className='text-[#171717]'>Chest:</strong> Measured flat
            1 inch below the armhole across the front, doubled for full
            circumference.
          </li>
          <li>
            <strong className='text-[#171717]'>Shoulder:</strong> Seam-to-seam
            across the dropped shoulder line.
          </li>
          <li>
            <strong className='text-[#171717]'>Length:</strong> Highest point
            of the shoulder collar seam down to the bottom hem.
          </li>
          <li>
            <strong className='text-[#171717]'>Fit Tip:</strong> True to an
            oversized streetwear cut—take your regular size for a relaxed boxy
            drape.
          </li>
        </ul>
      </div>

      <div className='lg:col-span-8'>
        <SizeChartTable />
      </div>
    </div>
  </div>
);

function PolicyTemplate({ title, path, notice, sections }) {
  return (
    <div className='mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-6'>
      <Meta title={`${title} | SWAGGIN`} canonicalPath={path} />
      <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
        Policy Information
      </p>
      <h1 className='font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
        {title}
      </h1>
      <Message variant='warning'>{notice}</Message>
      <div className='space-y-6 pt-2 border-t border-[#E5E5E5]'>
        {sections.map((s) => (
          <section key={s.heading} className='space-y-2 pt-2'>
            <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
              {s.heading}
            </h2>
            <p className='text-sm text-[#737373] leading-relaxed'>{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export const ShippingPolicyScreen = () => (
  <PolicyTemplate
    title='SHIPPING POLICY'
    path='/shipping-policy'
    notice='Draft storefront shipping overview reflecting configured application rules. Final courier SLAs and dispatch timelines require business sign-off before production launch.'
    sections={[
      {
        heading: 'Shipping Rates (India)',
        body: 'Orders below ₹999 incur a standard shipping charge of ₹99. Orders of ₹999 and above qualify for complimentary standard shipping.',
      },
      {
        heading: 'Order Tracking',
        body: 'Once your order is dispatched, courier details and tracking numbers appear in your Order Details page.',
      },
    ]}
  />
);

export const ReturnsPolicyScreen = () => (
  <PolicyTemplate
    title='RETURN & REFUND POLICY'
    path='/returns-policy'
    notice='Draft policy placeholder. Exact return window days and pickup eligibility must be finalized and approved by the business before go-live.'
    sections={[
      {
        heading: 'Cancellations',
        body: 'Orders in Pending Payment, Confirmed, or Processing status can be cancelled directly from your Order Details page, automatically restoring reserved inventory.',
      },
      {
        heading: 'Returns',
        body: 'Delivered orders include a Return Request option in your account order history for review by our team.',
      },
    ]}
  />
);

export const PrivacyPolicyScreen = () => (
  <PolicyTemplate
    title='PRIVACY POLICY'
    path='/privacy-policy'
    notice='Draft privacy notice placeholder. Review with legal counsel and add registered entity details before public launch.'
    sections={[
      {
        heading: 'Data Collected',
        body: 'Swaggin collects your account credentials, saved shipping addresses, and order history strictly to process purchases and communicate order updates.',
      },
      {
        heading: 'Payment Security',
        body: 'Payments are processed via Razorpay. Swaggin never stores raw card numbers, UPI PINs, or CVV details.',
      },
    ]}
  />
);

export const TermsScreen = () => (
  <PolicyTemplate
    title='TERMS & CONDITIONS'
    path='/terms'
    notice='Draft terms placeholder. Finalize legal entity name, governing jurisdiction in India, and commercial terms before public launch.'
    sections={[
      {
        heading: 'Pricing & Currency',
        body: 'All prices on Swaggin are listed in Indian Rupees (INR) and are inclusive of applicable taxes.',
      },
      {
        heading: 'Availability',
        body: 'Drop quantities are tracked at the size/colour variant level and confirmed upon successful order placement.',
      },
    ]}
  />
);

export const NotFoundScreen = () => (
  <div className='mx-auto max-w-2xl px-4 py-24 text-center space-y-6'>
    <Meta title='Page Not Found | SWAGGIN' />
    <p className='text-xs font-semibold uppercase tracking-[0.22em] text-[#737373]'>
      Error 404
    </p>
    <h1 className='font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#171717]'>
      PAGE NOT FOUND
    </h1>
    <p className='text-sm text-[#737373] max-w-md mx-auto'>
      The page you are looking for does not exist or has been moved. Return to
      Drop 001 to explore the collection.
    </p>
    <Link
      to='/shop'
      className='inline-flex items-center gap-2 bg-[#171717] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
    >
      Back to Drop 001
      <ArrowRight className='h-4 w-4' />
    </Link>
  </div>
);
