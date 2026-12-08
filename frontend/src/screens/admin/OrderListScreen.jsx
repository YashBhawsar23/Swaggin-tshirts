import { useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import Meta from '../../components/Meta';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import { formatINR } from '../../utils/currency';
import { useGetOrdersQuery } from '../../slices/ordersApiSlice';

const STATUS_FILTERS = [
  '',
  'Pending Payment',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Returned',
  'Refunded',
];

const OrderListScreen = () => {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const { data: orders, isLoading, error } = useGetOrdersQuery({
    status,
    search,
  });

  return (
    <AdminLayout
      title='Orders'
      subtitle='Search, filter, and manage customer order fulfilment and tracking.'
    >
      <Meta title='Admin Orders | SWAGGIN' />

      <div className='mb-6 flex flex-col gap-3 sm:flex-row sm:items-center'>
        <input
          type='search'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder='Search by Order #, customer name, email, or mobile...'
          className='w-full sm:max-w-sm border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm'
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label='Filter by fulfilment status'
          className='border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm'
        >
          <option value=''>All Fulfilment Statuses</option>
          {STATUS_FILTERS.filter(Boolean).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='danger'>
          {error?.data?.message || 'Error loading orders'}
        </Message>
      ) : (
        <div className='border border-[#E5E5E5] bg-white overflow-x-auto'>
          <table className='w-full text-left text-sm'>
            <thead className='border-b border-[#E5E5E5] bg-[#F0EEE9] text-xs uppercase tracking-wider text-[#737373]'>
              <tr>
                <th className='px-4 py-3'>Order #</th>
                <th className='px-4 py-3'>Customer</th>
                <th className='px-4 py-3'>Date</th>
                <th className='px-4 py-3'>Total</th>
                <th className='px-4 py-3'>Payment</th>
                <th className='px-4 py-3'>Fulfilment</th>
                <th className='px-4 py-3 text-right'>Manage</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#E5E5E5]'>
              {(orders || []).map((order) => (
                <tr key={order._id}>
                  <td className='px-4 py-3.5 font-semibold text-[#171717]'>
                    {order.orderNumber}
                  </td>
                  <td className='px-4 py-3.5'>
                    <p className='text-sm text-[#171717]'>
                      {order.shippingAddress?.fullName || order.user?.name}
                    </p>
                    <p className='text-xs text-[#737373]'>
                      {order.shippingAddress?.city}, {order.shippingAddress?.state}
                    </p>
                  </td>
                  <td className='px-4 py-3.5 text-xs text-[#737373]'>
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className='px-4 py-3.5 font-medium'>
                    {formatINR(order.totalPricePaise)}
                  </td>
                  <td className='px-4 py-3.5 text-xs'>
                    <span
                      className={`px-2 py-0.5 font-semibold ${
                        order.isPaid
                          ? 'bg-[#15803D]/10 text-[#15803D]'
                          : 'bg-[#F0EEE9] text-[#737373]'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className='px-4 py-3.5 text-xs font-medium text-[#171717]'>
                    {order.fulfilmentStatus}
                  </td>
                  <td className='px-4 py-3.5 text-right'>
                    <Link
                      to={`/order/${order._id}`}
                      className='text-xs font-semibold uppercase tracking-wider underline'
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default OrderListScreen;
