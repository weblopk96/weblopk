import React, { useId, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface LiquidButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'dark' | 'light' | 'solid';
  showArrow?: boolean;
  className?: string;
}

export const LiquidButton: React.FC<LiquidButtonProps> = ({
  children,
  variant = 'dark',
  showArrow = true,
  className = '',
  onMouseMove,
  ...props
}) => {
  const [originX, setOriginX] = useState(50);
  const gradId = useId();

  const handlePointerMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0) {
      const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      setOriginX(pct);
    }
    onMouseMove?.(e);
  };

  const baseStyles =
    variant === 'light'
      ? 'bg-[#0F172A] text-white border border-sky-400/50 hover:border-transparent'
      : variant === 'solid'
        ? 'bg-[#2563EB] text-white border border-[#2563EB] hover:border-transparent'
        : 'bg-white text-[#0F172A] border border-[#0F172A] hover:border-transparent';

  const textHoverColor =
    variant === 'light' ? 'group-hover:text-[#0F172A]' : 'group-hover:text-white';

  const gradientColors =
    variant === 'light'
      ? { start: '#38BDF8', mid: '#34D399', end: '#FBBF24' }
      : variant === 'solid'
        ? { start: '#4F46E5', mid: '#9333EA', end: '#E11D48' }
        : { start: '#2563EB', mid: '#7C3AED', end: '#E11D48' };

  return (
    <button
      onMouseMove={handlePointerMove}
      className={`group relative isolate inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 py-3 min-h-[44px] text-sm font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${baseStyles} ${className}`}
      {...props}
    >
      {/* Vibrant multi-color liquid wave rising on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 translate-y-[108%] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
      >
        <svg
          viewBox="0 0 240 24"
          preserveAspectRatio="none"
          className="liquid-wave-track absolute -top-[16px] left-0 h-[18px] w-[200%]"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={gradientColors.start} />
              <stop offset="50%" stopColor={gradientColors.mid} />
              <stop offset="100%" stopColor={gradientColors.end} />
            </linearGradient>
          </defs>
          <path
            fill={`url(#${gradId})`}
            d="M0,12 C30,2 60,22 90,12 C120,2 150,22 180,12 C210,2 240,22 240,12 L240,24 L0,24 Z"
          />
        </svg>
        <span
          className="block h-full w-full"
          style={{
            background: `linear-gradient(120deg, ${gradientColors.start} 0%, ${gradientColors.mid} 50%, ${gradientColors.end} 100%)`,
          }}
        />
      </span>

      {/* Cursor-tracking luminous sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-30"
        style={{
          background: `radial-gradient(circle 68px at ${originX}% 50%, rgba(255,255,255,0.85), transparent 80%)`,
        }}
      />

      <span
        className={`relative z-10 inline-flex items-center gap-2 transition-colors duration-300 ${textHoverColor}`}
      >
        <span>{children}</span>
        {showArrow && (
          <ArrowRight
            size={15}
            strokeWidth={2}
            className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
            aria-hidden="true"
          />
        )}
      </span>
    </button>
  );
};
