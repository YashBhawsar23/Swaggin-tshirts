import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

const steps = [
  { key: 'bag', label: 'Bag', to: '/cart' },
  { key: 'shipping', label: 'Address', to: '/shipping' },
  { key: 'payment', label: 'Payment', to: '/payment' },
  { key: 'review', label: 'Review', to: '/placeorder' },
  { key: 'confirm', label: 'Confirmation', to: null },
];

const CheckoutSteps = ({ currentStep = 1 }) => {
  return (
    <nav aria-label='Checkout progress' className='mb-8'>
      <ol className='flex items-center justify-between gap-2 border-b border-[#E5E5E5] pb-4 overflow-x-auto'>
        {steps.map((step, idx) => {
          const stepNumber = idx + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;

          const content = (
            <span className='inline-flex items-center gap-2 whitespace-nowrap'>
              <span
                className={`flex h-6 w-6 items-center justify-center text-xs font-medium border ${
                  isCompleted
                    ? 'bg-[#171717] text-[#C6F432] border-[#171717]'
                    : isCurrent
                      ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                      : 'bg-white text-[#737373] border-[#E5E5E5]'
                }`}
              >
                {isCompleted ? <Check className='h-3.5 w-3.5' /> : stepNumber}
              </span>
              <span
                className={`text-xs uppercase tracking-[0.14em] ${
                  isCurrent || isCompleted
                    ? 'font-semibold text-[#171717]'
                    : 'text-[#737373]'
                }`}
              >
                {step.label}
              </span>
            </span>
          );

          return (
            <li key={step.key} className='flex items-center'>
              {isCompleted && step.to ? (
                <Link to={step.to} className='hover:opacity-80'>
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
