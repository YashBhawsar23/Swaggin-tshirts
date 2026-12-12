import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const DEFAULT_SIZE_CHART = [
  { size: 'XS', chestInches: 40, shoulderInches: 19.5, lengthInches: 26.5, sleeveInches: 8.5 },
  { size: 'S', chestInches: 42, shoulderInches: 20.5, lengthInches: 27.5, sleeveInches: 9.0 },
  { size: 'M', chestInches: 44, shoulderInches: 21.5, lengthInches: 28.5, sleeveInches: 9.5 },
  { size: 'L', chestInches: 46, shoulderInches: 22.5, lengthInches: 29.5, sleeveInches: 10.0 },
  { size: 'XL', chestInches: 48, shoulderInches: 23.5, lengthInches: 30.5, sleeveInches: 10.5 },
  { size: 'XXL', chestInches: 50, shoulderInches: 24.5, lengthInches: 31.5, sleeveInches: 11.0 },
];

export function SizeChartTable({ sizeChart = DEFAULT_SIZE_CHART }) {
  const [unit, setUnit] = useState('in');
  const rows = sizeChart && sizeChart.length > 0 ? sizeChart : DEFAULT_SIZE_CHART;

  const formatMeasure = (inches) => {
    if (inches === undefined || inches === null || inches === '') return '—';
    const num = Number(inches);
    if (!Number.isFinite(num)) return '—';
    return unit === 'in' ? `${num}"` : `${(num * 2.54).toFixed(1)}`;
  };

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <p className='text-xs text-[#595959]'>
          Garment measurements in {unit === 'in' ? 'inches' : 'centimetres'} (oversized drop-shoulder cut).
        </p>
        <div
          className='inline-flex border border-[#E5E5E5] bg-[#F0EEE9] p-0.5'
          role='group'
          aria-label='Measurement unit'
        >
          <button
            type='button'
            onClick={() => setUnit('in')}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-medium uppercase ${
              unit === 'in'
                ? 'bg-[#171717] text-[#FAF9F6]'
                : 'text-[#595959] hover:text-[#171717]'
            }`}
          >
            Inches
          </button>
          <button
            type='button'
            onClick={() => setUnit('cm')}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-medium uppercase ${
              unit === 'cm'
                ? 'bg-[#171717] text-[#FAF9F6]'
                : 'text-[#595959] hover:text-[#171717]'
            }`}
          >
            CM
          </button>
        </div>
      </div>

      <div className='border border-[#E5E5E5] overflow-x-auto'>
        <table className='w-full text-left text-xs sm:text-sm'>
          <thead className='bg-[#F0EEE9] text-[10px] sm:text-xs uppercase tracking-[0.1em] text-[#595959]'>
            <tr>
              <th className='px-2.5 sm:px-4 py-2.5 sm:py-3 font-medium'>Size</th>
              <th className='px-2 sm:px-4 py-2.5 sm:py-3 font-medium'>Chest</th>
              <th className='px-2 sm:px-4 py-2.5 sm:py-3 font-medium'>Shoulder</th>
              <th className='px-2 sm:px-4 py-2.5 sm:py-3 font-medium'>Length</th>
              <th className='px-2 sm:px-4 py-2.5 sm:py-3 font-medium'>Sleeve</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-[#E5E5E5] bg-white'>
            {rows.map((row) => (
              <tr key={row.size}>
                <td className='px-2.5 sm:px-4 py-2.5 sm:py-3 font-semibold text-[#171717]'>
                  {row.size}
                </td>
                <td className='px-2 sm:px-4 py-2.5 sm:py-3 text-[#171717]'>
                  {formatMeasure(row.chestInches)}
                </td>
                <td className='px-2 sm:px-4 py-2.5 sm:py-3 text-[#171717]'>
                  {formatMeasure(row.shoulderInches)}
                </td>
                <td className='px-2 sm:px-4 py-2.5 sm:py-3 text-[#171717]'>
                  {formatMeasure(row.lengthInches)}
                </td>
                <td className='px-2 sm:px-4 py-2.5 sm:py-3 text-[#171717]'>
                  {formatMeasure(row.sleeveInches)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const SizeGuideModal = ({ isOpen, onClose, productName, sizeChart }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center p-4'
      role='dialog'
      aria-modal='true'
      aria-labelledby='size-guide-title'
    >
      <div className='fixed inset-0 bg-black/50' onClick={onClose} />
      <div className='relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-[#E5E5E5] bg-[#FAF9F6] p-5 sm:p-6 shadow-xl'>
        <div className='flex items-start justify-between border-b border-[#E5E5E5] pb-4 mb-5'>
          <div>
            <p className='text-[11px] uppercase tracking-[0.16em] text-[#595959]'>
              Size Guide
            </p>
            <h2
              id='size-guide-title'
              className='font-display text-xl font-bold text-[#171717]'
            >
              {productName || 'Oversized Tee Fit Guide'}
            </h2>
          </div>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close size guide'
            className='flex h-11 w-11 items-center justify-center -mr-2 -mt-2 text-[#595959] hover:text-[#171717]'
          >
            <X className='h-5 w-5' />
          </button>
        </div>

        <SizeChartTable sizeChart={sizeChart} />
      </div>
    </div>
  );
};

export default SizeGuideModal;
