import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Shirt,
  Tags,
  Boxes,
  ShoppingBag,
  Users,
} from 'lucide-react';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/productlist', label: 'Products', icon: Shirt },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/orderlist', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/userlist', label: 'Users', icon: Users },
];

const AdminLayout = ({ title, subtitle, actions, children }) => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8'>
      <div className='flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#595959]'>
            Swaggin Admin
          </p>
          <h1 className='mt-1 font-display text-3xl font-bold uppercase tracking-tight text-[#171717]'>
            {title}
          </h1>
          {subtitle && (
            <p className='mt-1 text-sm text-[#595959]'>{subtitle}</p>
          )}
        </div>
        {actions && <div className='flex flex-wrap gap-2'>{actions}</div>}
      </div>

      <nav
        aria-label='Admin sections'
        className='mt-6 flex gap-2 overflow-x-auto border-b border-[#E5E5E5] pb-4'
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  isActive
                    ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                    : 'border-[#E5E5E5] bg-white text-[#171717] hover:border-[#171717]'
                }`
              }
            >
              <Icon className='h-3.5 w-3.5' />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className='mt-8'>{children}</div>
    </div>
  );
};

export default AdminLayout;
