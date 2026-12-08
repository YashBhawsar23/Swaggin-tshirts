import { Link } from 'react-router-dom';
import Meta from '../components/Meta';
import Message from '../components/Message';
import { SizeChartTable } from '../components/SizeGuideModal';

export const AboutScreen = () => (
  <div className='mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8'>
    <Meta
      title='About Us | SWAGGIN'
      description='Swaggin is a direct-to-consumer Indian streetwear brand built around disciplined drops and oversized silhouettes.'
      canonicalPath='/about'
    />
    <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
      About Swaggin
    </p>
    <h1 className='font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#171717]'>
      WEAR YOUR VIBE.
    </h1>
    <div className='space-y-5 text-base text-[#737373] leading-relaxed'>
      <p>
        Swaggin is an independent direct-to-consumer Indian streetwear label
        focused on clean silhouettes, heavyweight comfort, and honest pricing.
      </p>
      <p>
        We launch in disciplined, small-batch drops rather than endless seasonal
        catalogs. Drop 001 introduces five oversized T-shirts engineered around
        one refined drop-shoulder fit.
      </p>
    </div>
    <Link
      to='/shop'
      className='inline-block bg-[#171717] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]'
    >
      Explore Drop 001
    </Link>
  </div>
);

export const ContactScreen = () => (
  <div className='mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-6'>
    <Meta title='Contact Us | SWAGGIN' canonicalPath='/contact' />
    <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
      Support
    </p>
    <h1 className='font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
      CONTACT US
    </h1>
    <Message variant='info'>
      Official brand support email, customer service hours, and registered
      business address will be published here once finalized by the Swaggin team.
    </Message>
    <p className='text-sm text-[#737373] leading-relaxed'>
      For existing orders, you can view live order status, cancel eligible
      unshipped orders, or submit a return request directly from your{' '}
      <Link to='/profile' className='underline text-[#171717]'>
        Account &amp; Order History
      </Link>
      .
    </p>
  </div>
);

export const SizeGuideScreen = () => (
  <div className='mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-6'>
    <Meta title='Size Guide | SWAGGIN' canonicalPath='/size-guide' />
    <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
      Fit Reference
    </p>
    <h1 className='font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
      OVERSIZED TEE SIZE GUIDE
    </h1>
    <SizeChartTable />
  </div>
);

function PolicyTemplate({ title, path, notice, sections }) {
  return (
    <div className='mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-6'>
      <Meta title={`${title} | SWAGGIN`} canonicalPath={path} />
      <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
        Policy Information
      </p>
      <h1 className='font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
        {title}
      </h1>
      <Message variant='warning'>{notice}</Message>
      <div className='space-y-6 pt-2'>
        {sections.map((s) => (
          <section key={s.heading} className='space-y-2'>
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
  <div className='mx-auto max-w-xl px-4 py-24 text-center space-y-5'>
    <Meta title='Page Not Found | SWAGGIN' />
    <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
      404
    </p>
    <h1 className='font-display text-4xl font-bold uppercase tracking-tight text-[#171717]'>
      PAGE NOT FOUND
    </h1>
    <p className='text-sm text-[#737373]'>
      The page you are looking for does not exist or has moved.
    </p>
    <Link
      to='/shop'
      className='inline-block bg-[#171717] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]'
    >
      Back to Shop
    </Link>
  </div>
);
