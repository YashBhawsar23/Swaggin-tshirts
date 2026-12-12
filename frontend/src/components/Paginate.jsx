import { Link } from 'react-router-dom';

const Paginate = ({ pages, page, isAdmin = false, keyword = '' }) => {
  if (!pages || pages <= 1) return null;

  return (
    <nav
      aria-label='Pagination'
      className='mt-10 flex items-center justify-center gap-2'
    >
      {[...Array(pages).keys()].map((x) => {
        const pageNum = x + 1;
        const to = isAdmin
          ? `/admin/productlist/${pageNum}`
          : keyword
            ? `/shop/search/${keyword}/page/${pageNum}`
            : `/shop/page/${pageNum}`;
        const active = pageNum === page;

        return (
          <Link
            key={pageNum}
            to={to}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3.5 py-2 text-xs font-medium uppercase tracking-wider border transition-colors ${
              active
                ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                : 'bg-white text-[#171717] border-[#E5E5E5] hover:border-[#171717]'
            }`}
          >
            {pageNum}
          </Link>
        );
      })}
    </nav>
  );
};

export default Paginate;
