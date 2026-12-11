import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { BrandId, HeroSlide } from '../data/catalog';

interface HeroSectionProps {
  hero: HeroSlide;
  onExploreBrand: (brand: BrandId | 'all') => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ hero, onExploreBrand }) => {
  // Default to full-banner so uploaded banners always occupy 100% of the hero area cleanly
  const isCustomFullBanner = hero.displayMode !== 'split';

  const bannerSlides = useMemo(
    () => [
      {
        id: hero.id || 'primary-banner',
        image: hero.image,
        mobileImage: hero.mobileImage,
        targetBrand: hero.targetBrand || 'all',
        alt:
          hero.kicker?.trim() ||
          `${hero.headlineLine1 || ''} ${hero.headlineLine2 || ''}`.trim() ||
          'Karomi Group Promotional Banner',
      },
      ...(hero.extraBanners || []).filter((b) => Boolean(b.image)),
    ],
    [hero]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (activeIndex >= bannerSlides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, bannerSlides.length]);

  useEffect(() => {
    if (!isCustomFullBanner || bannerSlides.length <= 1 || paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % bannerSlides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isCustomFullBanner, bannerSlides.length, paused]);

  if (isCustomFullBanner) {
    const currentSlide = bannerSlides[activeIndex] || bannerSlides[0];
    const isCoverFit = hero.bannerFit === 'cover';
    const isContainerBox = hero.bannerWidth === 'container';
    const desktopSrc = currentSlide.image || '/assets/karomi/hero-showcase.png';
    const mobileSrc = currentSlide.mobileImage || desktopSrc;

    const hasLeftTextContent = Boolean(
      hero.kicker?.trim() ||
        hero.headlineLine1?.trim() ||
        hero.headlineLine2?.trim() ||
        hero.subtitle?.trim() ||
        hero.ctaLabel?.trim()
    );
    const showLeftOverlay =
      activeIndex === 0 && hero.showLeftText !== false && hasLeftTextContent;

    const themeKey = hero.textTheme || 'blue';
    const textStyles =
      themeKey === 'light'
        ? {
            scrim: 'bg-gradient-to-r from-[#061844]/80 via-[#061844]/35 to-transparent',
            kicker: 'text-[#FACC15]',
            headline: 'text-white drop-shadow-[0_2px_10px_rgba(6,24,68,0.45)]',
            subtitle: 'text-white/90',
          }
        : themeKey === 'black'
        ? {
            scrim: 'bg-gradient-to-r from-white/90 via-white/55 to-transparent md:bg-none',
            kicker: 'text-[#374151]',
            headline: 'text-[#111827]',
            subtitle: 'text-[#1F2937]',
          }
        : themeKey === 'orange'
        ? {
            scrim: 'bg-gradient-to-r from-white/90 via-white/55 to-transparent md:bg-none',
            kicker: 'text-[#0A2259]',
            headline: 'text-[#EA580C]',
            subtitle: 'text-[#1E293B]',
          }
        : themeKey === 'blue'
        ? {
            scrim: 'bg-gradient-to-r from-[#F4F8FF]/90 via-[#F4F8FF]/55 to-transparent md:bg-none',
            kicker: 'text-[#F97316]',
            headline: 'text-[#0052CC]',
            subtitle: 'text-[#0A2259]/90',
          }
        : {
            scrim: 'bg-gradient-to-r from-[#F4F8FF]/90 via-[#F4F8FF]/55 to-transparent md:bg-none',
            kicker: 'text-[#F97316]',
            headline: 'text-[#0A2259]',
            subtitle: 'text-[#0A2259]/85',
          };

    return (
      <section
        aria-label="Karomi Group Banner Showcase"
        className={
          isContainerBox
            ? 'max-w-[1280px] mx-auto px-3 sm:px-4 pt-3 sm:pt-4 pb-1'
            : 'w-full relative overflow-hidden bg-white'
        }
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className={`relative overflow-hidden group bg-white ${
            isContainerBox
              ? 'rounded-2xl border border-[#D0DFF4] shadow-[0_10px_28px_-8px_rgba(10,34,89,0.14)]'
              : 'w-full'
          }`}
        >
          <button
            type="button"
            onClick={() => onExploreBrand(currentSlide.targetBrand)}
            aria-label={currentSlide.alt || 'Explore Banner Offer'}
            className="relative block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0052CC]"
          >
            {/* Desktop Banner Image: full 100% width with natural aspect or cover */}
            <img
              src={desktopSrc}
              alt={currentSlide.alt || 'Karomi Group Banner'}
              referrerPolicy="no-referrer"
              className={`hidden md:block w-full transition-transform duration-300 group-hover:scale-[1.004] ${
                isCoverFit
                  ? 'h-[320px] lg:h-[440px] object-cover object-center'
                  : 'h-auto block'
              }`}
            />

            {/* Mobile Banner Image */}
            <img
              src={mobileSrc}
              alt={currentSlide.alt || 'Karomi Group Banner'}
              referrerPolicy="no-referrer"
              className={`md:hidden block w-full ${
                isCoverFit || showLeftOverlay
                  ? 'min-h-[195px] sm:min-h-[250px] max-h-[300px] object-cover object-right'
                  : 'h-auto block'
              }`}
            />

            {/* Left-Side Text Overlay over Full Banner */}
            {showLeftOverlay && (
              <>
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 ${textStyles.scrim}`}
                />

                <div className="pointer-events-none absolute inset-0 flex items-center">
                  <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-8 lg:px-10">
                    <div className="max-w-[60%] sm:max-w-[52%] lg:max-w-[46%]">
                      {hero.kicker?.trim() && (
                        <p
                          className={`font-display font-bold text-[11px] sm:text-base lg:text-xl leading-tight mb-0.5 sm:mb-1.5 ${textStyles.kicker}`}
                        >
                          {hero.kicker}
                        </p>
                      )}

                      {(hero.headlineLine1?.trim() || hero.headlineLine2?.trim()) && (
                        <h1
                          className={`font-display font-extrabold text-[20px] sm:text-3xl md:text-4xl lg:text-[48px] xl:text-[52px] leading-[1.08] tracking-tight ${textStyles.headline}`}
                          style={{ textWrap: 'balance' }}
                        >
                          {hero.headlineLine1?.trim() && (
                            <span className="block">{hero.headlineLine1}</span>
                          )}
                          {hero.headlineLine2?.trim() && (
                            <span className="block">{hero.headlineLine2}</span>
                          )}
                        </h1>
                      )}

                      {hero.subtitle?.trim() && (
                        <p
                          className={`mt-1 sm:mt-2.5 font-semibold text-[11px] sm:text-sm lg:text-lg leading-snug ${textStyles.subtitle}`}
                        >
                          {hero.subtitle}
                        </p>
                      )}

                      {hero.ctaLabel?.trim() && (
                        <span className="mt-2.5 sm:mt-5 inline-flex items-center gap-1.5 sm:gap-2.5 px-3.5 py-1.5 sm:px-6 sm:py-3 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#F97316] group-hover:from-[#EA580C] group-hover:to-[#FF6B00] text-white font-semibold text-[11px] sm:text-sm lg:text-base shadow-[0_6px_18px_rgba(249,115,22,0.35)] transition-transform duration-150 whitespace-nowrap">
                          <span>{hero.ctaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Optional corner CTA when Left Text Overlay is turned off */}
            {!showLeftOverlay && hero.showBannerCta && hero.ctaLabel.trim() && (
              <span className="pointer-events-none absolute bottom-3 right-3 sm:bottom-5 sm:right-6 inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#F97316] text-white font-bold text-xs sm:text-sm shadow-[0_6px_18px_rgba(10,34,89,0.28)] whitespace-nowrap">
                <span>{hero.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </span>
            )}
          </button>

          {/* Slider Arrows & Dots when 2+ Banners exist */}
          {bannerSlides.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(
                    (prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length
                  );
                }}
                aria-label="Previous banner"
                className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-[#0A2259] shadow-md flex items-center justify-center md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => (prev + 1) % bannerSlides.length);
                }}
                aria-label="Next banner"
                className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-[#0A2259] shadow-md flex items-center justify-center md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0A2259]/35 backdrop-blur-xs">
                {bannerSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(idx);
                    }}
                    aria-label={`Show banner ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex ? 'w-5 bg-white' : 'w-2 bg-white/55 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    );
  }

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
              onClick={() => onExploreBrand(hero.targetBrand)}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#F97316] text-white font-bold text-xs shadow-[0_4px_14px_rgba(249,115,22,0.4)] active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="col-span-6 flex items-end justify-end">
            <img
              src={hero.mobileImage || hero.image}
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
