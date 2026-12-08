import { Star } from 'lucide-react';

const Rating = ({ value = 0, text = '' }) => {
  return (
    <div className='inline-flex items-center gap-1.5 text-xs text-[#737373]'>
      <div className='flex items-center gap-0.5' aria-label={`Rated ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = value >= star - 0.25;
          return (
            <Star
              key={star}
              className={`h-3.5 w-3.5 ${
                filled ? 'fill-[#171717] text-[#171717]' : 'text-[#D4D4D4]'
              }`}
              aria-hidden='true'
            />
          );
        })}
      </div>
      {text && <span>{text}</span>}
    </div>
  );
};

export default Rating;
