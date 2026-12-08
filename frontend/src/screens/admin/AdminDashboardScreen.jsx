import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import Meta from '../../components/Meta';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import { formatINR } from '../../utils/currency';
import { useGetAdminMetricsQuery } from '../../slices/ordersApiSlice';

const AdminDashboardScreen = () => {
  const { data: metrics, isLoading, error } = useGetAdminMetricsQuery();

  return (
    <AdminLayout
      title='Overview'
      subtitle='Live database-derived store metrics across orders, products, and variant stock.'
    >
      <Meta title='Admin Dashboard | SWAGGIN' />

      {isLoading ? (
        <Loader label='Loading store metrics...' />
      ) : error ? (
        <Message variant='danger'>
          {error?.data?.message || 'Unable to load admin metrics'}
        </Message>
      ) : (
        <div className='space-y-8'>
          <div className='grid grid-cols-2 gap-4 lg:grid-cols-6'>
            <div className='border border-[#E5E5E5] bg-white p-4'>
              <p className='text-[11px] uppercase tracking-wider text-[#737373]'>
                Paid Revenue
              </p>
              <p className='mt-2 font-display text-2xl font-bold text-[#171717]'>
                {formatINR(metrics.revenuePaise)}
              </p>
            </div>
            <div className='border border-[#E5E5E5] bg-white p-4'>
              <p className='text-[11px] uppercase tracking-wider text-[#737373]'>
                Total Orders
              </p>
              <p className='mt-2 font-display text-2xl font-bold text-[#171717]'>
                {metrics.totalOrders}
              </p>
            </div>
            <div className='border border-[#E5E5E5] bg-white p-4'>
              <p className='text-[11px] uppercase tracking-wider text-[#737373]'>
                Paid Orders
              </p>
              <p className='mt-2 font-display text-2xl font-bold text-[#15803D]'>
                {metrics.paidOrders}
              </p>
            </div>
            <div className='border border-[#E5E5E5] bg-white p-4'>
              <p className='text-[11px] uppercase tracking-wider text-[#737373]'>
                Pending Orders
              </p>
              <p className='mt-2 font-display text-2xl font-bold text-[#171717]'>
                {metrics.pendingOrders}
              </p>
            </div>
            <div className='border border-[#E5E5E5] bg-white p-4'>
              <p className='text-[11px] uppercase tracking-wider text-[#737373]'>
                Active Products
              </p>
              <p className='mt-2 font-display text-2xl font-bold text-[#171717]'>
                {metrics.activeProducts}
              </p>
            </div>
            <div className='border border-[#E5E5E5] bg-white p-4'>
              <p className='text-[11px] uppercase tracking-wider text-[#737373]'>
                Customers
              </p>
              <p className='mt-2 font-display text-2xl font-bold text-[#171717]'>
                {metrics.totalCustomers}
              </p>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-8 lg:grid-cols-2'>
            {/* Low & Out-of-Stock Variants */}
            <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
              <div className='flex items-center justify-between'>
                <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
                  Inventory Alerts
                </h2>
                <Link
                  to='/admin/inventory'
                  className='text-xs font-semibold uppercase tracking-wider underline'
                >
                  Manage Stock
                </Link>
              </div>

              {metrics.outOfStockVariants.length === 0 &&
              metrics.lowStockVariants.length === 0 ? (
                <Message variant='success'>
                  All active variants are well stocked.
                </Message>
              ) : (
                <div className='divide-y divide-[#E5E5E5] text-sm'>
                  {metrics.outOfStockVariants.map((v) => (
                    <div
                      key={v.variantId}
                      className='flex items-center justify-between py-2.5'
                    >
                      <div>
                        <p className='font-medium text-[#171717]'>
                          {v.productName} ({v.size}
                          {v.colorName ? ` · ${v.colorName}` : ''})
                        </p>
                        <p className='text-xs text-[#737373]'>SKU: {v.sku}</p>
                      </div>
                      <span className='bg-[#DC2626]/10 px-2 py-0.5 text-xs font-semibold text-[#DC2626]'>
                        Out of stock (0)
                      </span>
                    </div>
                  ))}
                  {metrics.lowStockVariants.map((v) => (
                    <div
                      key={v.variantId}
                      className='flex items-center justify-between py-2.5'
                    >
                      <div>
                        <p className='font-medium text-[#171717]'>
                          {v.productName} ({v.size}
                          {v.colorName ? ` · ${v.colorName}` : ''})
                        </p>
                        <p className='text-xs text-[#737373]'>SKU: {v.sku}</p>
                      </div>
                      <span className='bg-[#F0EEE9] px-2 py-0.5 text-xs font-semibold text-[#171717]'>
                        Low stock ({v.stock})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
              <div className='flex items-center justify-between'>
                <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
                  Recent Orders
                </h2>
                <Link
                  to='/admin/orderlist'
                  className='text-xs font-semibold uppercase tracking-wider underline'
                >
                  View All
                </Link>
              </div>

              {metrics.recentOrders.length === 0 ? (
                <p className='text-sm text-[#737373]'>No orders placed yet.</p>
              ) : (
                <div className='divide-y divide-[#E5E5E5] text-sm'>
                  {metrics.recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className='flex items-center justify-between py-3'
                    >
                      <div>
                        <Link
                          to={`/order/${order._id}`}
                          className='font-semibold text-[#171717] hover:underline'
                        >
                          {order.orderNumber}
                        </Link>
                        <p className='text-xs text-[#737373]'>
                          {order.user?.name || order.shippingAddress?.fullName} ·{' '}
                          {order.fulfilmentStatus}
                        </p>
                      </div>
                      <div className='text-right'>
                        <p className='font-semibold text-[#171717]'>
                          {formatINR(order.totalPricePaise)}
                        </p>
                        <p className='text-xs text-[#737373]'>
                          {order.paymentStatus}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboardScreen;
