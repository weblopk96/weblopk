import React from 'react';

interface FluidLinkProps {
  children: React.ReactNode;
  onClick?: () => void;
  active?: boolean;
  darkSurface?: boolean;
  className?: string;
  href?: string;
}

export const FluidLink: React.FC<FluidLinkProps> = ({
  children,
  onClick,
  active = false,
  darkSurface = false,
  className = '',
  href,
}) => {
  const baseTextColor = darkSurface
    ? active
      ? 'text-white'
      : 'text-slate-300 hover:text-sky-300'
    : active
      ? 'text-blue-700'
      : 'text-slate-600 hover:text-blue-700';

  const underlineColor = darkSurface
    ? 'bg-gradient-to-r from-sky-400 via-emerald-400 to-amber-300'
    : 'bg-gradient-to-r from-blue-600 via-violet-600 to-rose-500';

  const content = (
    <>
      <span className="relative block overflow-hidden leading-tight py-0.5">
        <span className="block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-full block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full"
        >
          {children}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-0 h-[2px] w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${underlineColor} ${
          active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
        }`}
      />
    </>
  );

  const sharedClasses = `group relative inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${baseTextColor} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        onClick={(e) => {
          if (onClick) {
            e.preventDefault();
            onClick();
          }
        }}
        className={sharedClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={sharedClasses}>
      {content}
    </button>
  );
};
