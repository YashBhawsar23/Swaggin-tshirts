const Loader = ({ label = 'Loading...' }) => {
  return (
    <div
      className='flex flex-col items-center justify-center py-16 gap-3'
      role='status'
      aria-live='polite'
    >
      <div className='h-8 w-8 animate-spin rounded-full border-2 border-[#E5E5E5] border-t-[#171717]' />
      <span className='text-xs uppercase tracking-[0.18em] text-[#737373]'>
        {label}
      </span>
    </div>
  );
};

export const ProductGridSkeleton = ({ count = 5 }) => {
  return (
    <div className='grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5'>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className='animate-pulse space-y-3'>
          <div className='aspect-[2/3] w-full bg-[#F0EEE9]' />
          <div className='h-4 w-3/4 bg-[#F0EEE9]' />
          <div className='h-3 w-1/3 bg-[#F0EEE9]' />
        </div>
      ))}
    </div>
  );
};

export default Loader;
