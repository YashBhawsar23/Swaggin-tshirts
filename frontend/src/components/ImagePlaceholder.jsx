import { Image as ImageIcon } from 'lucide-react';

const ImagePlaceholder = ({
  label = 'IMAGE',
  sublabel = '',
  aspectClass = '',
  tone = 'light',
  compact = false,
  align = 'center',
  className = '',
}) => {
  const isDark = tone === 'dark';

  return (
    <div
      role='img'
      aria-label={label}
      className={`relative flex h-full w-full flex-col items-center overflow-hidden select-none ${
        align === 'upper'
          ? 'justify-start pt-10 sm:pt-14 md:pt-16'
          : 'justify-center'
      } ${
        isDark
          ? 'bg-[#1D1D1B] text-[#FAF9F6]/70 border border-[#2F2F2C]'
          : 'bg-[#ECE9E2] text-[#737373] border border-[#E5E5E5]'
      } ${aspectClass} ${className}`}
    >
      <div
        className={`flex flex-col items-center justify-center text-center ${
          compact ? 'gap-1 px-2' : 'gap-2 px-4'
        }`}
      >
        <div
          className={`flex items-center justify-center border ${
            compact ? 'h-7 w-7' : 'h-10 w-10'
          } ${
            isDark
              ? 'border-[#FAF9F6]/15 bg-[#FAF9F6]/5 text-[#FAF9F6]/65'
              : 'border-[#171717]/12 bg-white/75 text-[#171717]/55'
          }`}
        >
          <ImageIcon
            className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'}
            strokeWidth={1.5}
            aria-hidden='true'
          />
        </div>

        <span
          className={`font-display font-medium uppercase tracking-[0.18em] ${
            compact ? 'text-[9px]' : 'text-[10px] sm:text-[11px]'
          } ${isDark ? 'text-[#FAF9F6]/75' : 'text-[#171717]/70'}`}
        >
          {label}
        </span>

        {sublabel && !compact && (
          <span
            className={`text-[10px] tracking-[0.12em] uppercase ${
              isDark ? 'text-[#FAF9F6]/40' : 'text-[#737373]/80'
            }`}
          >
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};

export default ImagePlaceholder;
