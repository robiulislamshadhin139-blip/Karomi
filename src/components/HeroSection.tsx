import React from 'react';
import { ArrowRight } from 'lucide-react';
import { HeroSlide, BrandId } from '../data/catalog';

interface HeroSectionProps {
  hero: HeroSlide;
  onExploreBrand: (brand: BrandId | 'all') => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ hero, onExploreBrand }) => {
  return (
    <section
      aria-label="Karomi Group Showcase"
      className="relative overflow-hidden bg-gradient-to-br from-[#F4F8FF] via-[#E8F1FF] to-[#DCEAFF] pb-6 md:pb-20 pt-4 md:pt-10"
    >
      {/* Flowing Decorative Blue & Orange Waves */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <path
          d="M0,310 C180,260 280,380 490,395 L0,420 Z"
          fill="#0052CC"
          opacity="0.92"
        />
        <path
          d="M0,345 C140,315 240,395 420,420 L0,420 Z"
          fill="#0A2463"
          opacity="0.88"
        />
        <path
          d="M900,0 C1100,90 1280,45 1440,145 L1440,0 Z"
          fill="#C7DFFE"
          opacity="0.55"
        />
        <path
          d="M1140,420 C1240,320 1350,240 1440,210 L1440,420 Z"
          fill="#0B46B5"
          opacity="0.9"
        />
        {/* Subtle bottom orange ribbon visible cleanly on mobile curved base */}
        <path
          d="M980,420 C1180,395 1330,365 1440,350 L1440,420 Z"
          fill="#F97316"
          className="md:hidden"
          opacity="0.95"
        />
      </svg>

      {/* Mobile Hero Layout (matches mobile preview design) */}
      <div className="md:hidden px-3.5 relative z-10">
        <div className="grid grid-cols-12 items-center gap-2">
          <div className="col-span-6 py-2">
            <p className="font-display italic font-bold text-[#0A2259] text-[15px] leading-tight">
              {hero.scriptLine1}
            </p>
            <p className="font-display italic font-extrabold text-[#F97316] text-[18px] leading-tight mt-0.5">
              {hero.scriptLine2}
            </p>
            <p className="mt-2 text-[11px] font-bold text-[#0A2259]/90 leading-snug">
              {hero.subtitle}
            </p>

            <button
              type="button"
              onClick={() => onExploreBrand('all')}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#F97316] text-white font-bold text-xs shadow-[0_4px_14px_rgba(249,115,22,0.4)] active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="col-span-6 flex items-end justify-end">
            <img
              src={hero.image}
              alt="Karomi Group products showcase"
              referrerPolicy="no-referrer"
              className="w-full h-[142px] object-contain object-right drop-shadow-[0_8px_16px_rgba(10,34,89,0.16)]"
            />
          </div>
        </div>
      </div>

      {/* Desktop & Tablet Hero Layout */}
      <div className="hidden md:block max-w-[1220px] mx-auto px-10 relative z-10">
        <div className="grid grid-cols-12 items-center gap-8">
          <div className="col-span-5 text-left">
            <p className="font-display font-bold text-[#F97316] text-xl mb-1.5">
              {hero.kicker}
            </p>
            <h1
              className="font-display font-extrabold text-[#0A2259] text-[46px] lg:text-[52px] leading-[1.08] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              <span className="block">{hero.headlineLine1}</span>
              <span className="block">{hero.headlineLine2}</span>
            </h1>
            <p className="mt-2.5 text-[#0A2259]/85 font-semibold text-lg">
              {hero.subtitle}
            </p>

            <div className="mt-6 flex items-center justify-start gap-3">
              <button
                type="button"
                onClick={() => onExploreBrand(hero.targetBrand)}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#F97316] hover:from-[#EA580C] hover:to-[#FF6B00] text-white font-semibold text-base shadow-[0_6px_18px_rgba(249,115,22,0.35)] transition-transform duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>{hero.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="col-span-7 flex flex-col items-end">
            <div className="self-end text-right mb-1 pr-2">
              <p className="font-display italic font-bold text-[#0A2259] text-xl leading-tight">
                {hero.scriptLine1}
                <br />
                <span className="text-[#0E3A8A]">{hero.scriptLine2}</span>
              </p>
              <svg viewBox="0 0 180 12" className="w-36 h-2.5 ml-auto mt-0.5" aria-hidden="true">
                <path
                  d="M4 9 Q90 1 176 5"
                  fill="none"
                  stroke="#F97316"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="relative w-full max-w-[600px]">
              <img
                src={hero.image}
                alt={`${hero.kicker} featured showcase`}
                referrerPolicy="no-referrer"
                className="w-full h-[270px] lg:h-[290px] object-contain rounded-2xl drop-shadow-[0_12px_24px_rgba(10,34,89,0.14)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
