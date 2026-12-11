import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { BrandInfo, BrandId, SiteSettings } from '../data/catalog';

interface BrandsStripProps {
  brands: BrandInfo[];
  siteSettings: SiteSettings;
  onOpenDivision: (brand: BrandId) => void;
  onExploreAllProducts: () => void;
}

export const BrandsStrip: React.FC<BrandsStripProps> = ({
  brands,
  siteSettings,
  onOpenDivision,
  onExploreAllProducts,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const visibleBrands = brands.filter((b) => b.visible !== false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [updateScrollButtons, visibleBrands.length]);

  const handleScroll = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.68));
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  if (visibleBrands.length === 0) return null;

  return (
    <section
      id="our-brands"
      aria-label="Our Brands"
      className="max-w-[1280px] mx-auto px-2.5 sm:px-4 pt-5 sm:pt-7 pb-2 relative z-20 scroll-mt-20 md:scroll-mt-36"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2 sm:gap-4 mb-3 sm:mb-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <span
            className="hidden sm:block w-1.5 h-8 rounded-full bg-gradient-to-b from-[#0A2259] to-[#0052CC] shrink-0"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h2 className="font-display font-extrabold text-[#0A2259] text-lg sm:text-2xl leading-tight truncate">
              {siteSettings.brandsTitle || 'Our Brands'}
            </h2>
            <p className="hidden sm:block text-xs sm:text-sm text-slate-600 truncate">
              {siteSettings.brandsSubtitle || 'Explore Our Specialized Brands'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            aria-label="Scroll brands left"
            className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:border-[#0052CC] hover:text-[#0052CC] text-[#0A2259] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default disabled:hover:border-slate-200 disabled:hover:text-[#0A2259]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            aria-label="Scroll brands right"
            className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:border-[#0052CC] hover:text-[#0052CC] text-[#0A2259] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default disabled:hover:border-slate-200 disabled:hover:text-[#0A2259]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onExploreAllProducts}
            className="hidden sm:inline-flex items-center gap-1 ml-1 text-xs sm:text-sm font-bold text-[#0044BB] hover:text-[#FF6B00] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Browse All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Banner Cards */}
      <div
        ref={scrollContainerRef}
        onScroll={updateScrollButtons}
        onMouseDown={(e) => {
          const el = scrollContainerRef.current;
          if (!el) return;
          dragStateRef.current = {
            active: true,
            startX: e.pageX,
            scrollLeft: el.scrollLeft,
            moved: false,
          };
        }}
        onMouseMove={(e) => {
          const st = dragStateRef.current;
          const el = scrollContainerRef.current;
          if (!st.active || !el) return;
          const delta = e.pageX - st.startX;
          if (Math.abs(delta) > 6) {
            st.moved = true;
            el.scrollLeft = st.scrollLeft - delta;
          }
        }}
        onMouseUp={() => {
          dragStateRef.current.active = false;
        }}
        onMouseLeave={() => {
          dragStateRef.current.active = false;
        }}
        className="flex gap-3 sm:gap-4 overflow-x-auto snap-x no-scrollbar pb-1 select-none"
      >
        {visibleBrands.map((brand) => (
          <button
            key={brand.id}
            type="button"
            onClick={() => {
              if (dragStateRef.current.moved) {
                dragStateRef.current.moved = false;
                return;
              }
              onOpenDivision(brand.id);
            }}
            className={`relative shrink-0 snap-start w-[82%] sm:w-[46%] lg:w-[calc((100%-40px)/3.12)] h-[118px] sm:h-[138px] lg:h-[152px] rounded-lg overflow-hidden bg-gradient-to-r ${brand.heroGradient} border border-slate-200/80 hover:border-[#0052CC] transition-colors flex items-stretch text-left cursor-pointer`}
          >
            {/* Left Content Panel */}
            <div className="relative z-10 flex-1 px-4 py-3 sm:px-5 sm:py-4 flex flex-col justify-between min-w-0">
              <div>
                <h3 className="font-display font-extrabold text-white text-sm sm:text-base lg:text-lg leading-snug truncate">
                  {brand.name}
                </h3>
                <p className="text-[11px] sm:text-xs text-white/85 mt-0.5 line-clamp-2 leading-snug">
                  {brand.showCardCaption !== false ? brand.categoryLabel : brand.tagline}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-white">
                <span>Shop Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Right Visual Panel with Soft Edge Blend */}
            <div className="relative w-[42%] sm:w-[44%] h-full shrink-0 overflow-hidden">
              {brand.image && (
                <img
                  src={brand.image}
                  alt={`${brand.name} — ${brand.categoryLabel}`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  draggable={false}
                  className="w-full h-full object-cover object-center"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/35 via-black/10 to-transparent pointer-events-none"
              />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
