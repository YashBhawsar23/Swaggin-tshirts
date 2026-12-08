import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const styles = {
  danger: 'border-[#DC2626]/30 bg-[#DC2626]/5 text-[#DC2626]',
  error: 'border-[#DC2626]/30 bg-[#DC2626]/5 text-[#DC2626]',
  success: 'border-[#15803D]/30 bg-[#15803D]/5 text-[#15803D]',
  info: 'border-[#E5E5E5] bg-[#F0EEE9] text-[#171717]',
  warning: 'border-[#171717]/30 bg-[#F0EEE9] text-[#171717]',
};

const Message = ({ variant = 'info', children, className = '' }) => {
  const style = styles[variant] || styles.info;
  const Icon =
    variant === 'danger' || variant === 'error'
      ? AlertCircle
      : variant === 'success'
        ? CheckCircle2
        : Info;

  return (
    <div
      role={variant === 'danger' || variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 border px-4 py-3 text-sm ${style} ${className}`}
    >
      <Icon className='h-4 w-4 mt-0.5 shrink-0' aria-hidden='true' />
      <div className='leading-relaxed'>{children}</div>
    </div>
  );
};

export default Message;
