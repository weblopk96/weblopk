import React from 'react';
import { ResilientImage } from './ResilientImage';

interface PageHeroProps {
  imageSrc: string;
  imageAlt: string;
  kicker: string;
  kickerClassName?: string;
  title: React.ReactNode;
  subtitle: string;
  minHeightClass?: string;
  children?: React.ReactNode;
}

export const PageHero: React.FC<PageHeroProps> = ({
  imageSrc,
  imageAlt,
  kicker,
  kickerClassName = 'text-sky-300',
  title,
  subtitle,
  minHeightClass = 'min-h-[420px] md:min-h-[490px]',
  children,
}) => {
  return (
    <section className={`relative w-full overflow-hidden bg-slate-950 text-white ${minHeightClass} flex items-center`}>
      {/* Background Photography */}
      <ResilientImage
        src={imageSrc}
        alt={imageAlt}
        fallbackLabel="weblopk studio"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* High-contrast multi-stop scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/76 to-slate-950/48"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/35"
      />

      {/* Hero Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 py-16 md:px-10 md:py-24">
        <div className="max-w-3xl">
          <p className={`text-xs font-semibold tracking-wide ${kickerClassName}`}>{kicker}</p>
          <h1 className="mt-4 font-display text-[clamp(2.25rem,4.2vw,3.85rem)] font-bold leading-[1.06] tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 md:text-lg">
            {subtitle}
          </p>
          {children && <div className="mt-9 flex flex-wrap items-center gap-6">{children}</div>}
        </div>
      </div>
    </section>
  );
};
