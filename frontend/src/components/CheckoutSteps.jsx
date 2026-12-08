import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

const steps = [
  { key: 'bag', label: 'Bag', shortLabel: 'Bag', to: '/cart' },
  { key: 'shipping', label: 'Address', shortLabel: 'Address', to: '/shipping' },
  { key: 'payment', label: 'Payment', shortLabel: 'Pay', to: '/payment' },
  { key: 'review', label: 'Review', shortLabel: 'Review', to: '/placeorder' },
  { key: 'confirm', label: 'Confirm', shortLabel: 'Done', to: null },
];

const CheckoutSteps = ({ currentStep = 1 }) => {
  return (
    <nav aria-label='Checkout progress' className='mb-8'>
      <ol className='grid grid-cols-5 gap-1 sm:gap-4 border-b border-[#E5E5E5] pb-4'>
        {steps.map((step, idx) => {
          const stepNumber = idx + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;

          const content = (
            <span className='flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2 text-center sm:text-left'>
              <span
                className={`flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center text-[11px] font-medium border ${
                  isCompleted
                    ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                    : isCurrent
                      ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                      : 'bg-white text-[#737373] border-[#E5E5E5]'
                }`}
              >
                {isCompleted ? <Check className='h-3 w-3' /> : stepNumber}
              </span>
              <span
                className={`text-[10px] sm:text-xs uppercase tracking-[0.08em] sm:tracking-[0.14em] ${
                  isCurrent || isCompleted
                    ? 'font-semibold text-[#171717]'
                    : 'text-[#737373]'
                }`}
              >
                <span className='sm:hidden'>{step.shortLabel}</span>
                <span className='hidden sm:inline'>{step.label}</span>
              </span>
            </span>
          );

          return (
            <li key={step.key} className='min-w-0'>
              {isCompleted && step.to ? (
                <Link to={step.to} className='block hover:opacity-80'>
                  {content}
                </Link>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default CheckoutSteps;
