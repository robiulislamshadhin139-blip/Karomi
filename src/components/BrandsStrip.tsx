import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BrandInfo, BrandId, SiteSettings } from '../data/catalog';

interface BrandsStripProps {
  brands: BrandInfo[];
  siteSettings: SiteSettings;
  onOpenDivision: (brand: BrandId) => void;
  onExploreAllProducts: () => void;
}

const EXPLORE_BTN_STYLES: Record<BrandId, string> = {
  tech: 'bg-gradient-to-r from-[#0052CC] to-[#0070F3]',
  fashion: 'bg-gradient-to-r from-[#EA580C] to-[#F97316]',
  beauty: 'bg-gradient-to-r from-[#DB2777] to-[#EC4899]',
  care: 'bg-gradient-to-r from-[#15803D] to-[#22C55E]',
  'home-living': 'bg-gradient-to-r from-[#5B21B6] to-[#7C3AED]',
};

export const BrandsStrip: React.FC<BrandsStripProps> = ({
  brands,
  siteSettings,
  onOpenDivision,
  onExploreAllProducts,
}) => {
  const visibleBrands = brands.filter((b) => b.visible !== false);
  const topThree = visibleBrands.slice(0, 3);
  const bottomTwo = visibleBrands.slice(3);

  return (
    <section
      id="our-brands"
      aria-label="Our Business Divisions"
      className="max-w-[1280px] mx-auto px-3 sm:px-4 pt-4 lg:pt-0 lg:-mt-10 relative z-20 scroll-mt-24 lg:scroll-mt-36"
    >
      {/* Mobile & Tablet Layout: Full-Bleed Cards (3 top + 2 bottom) */}
      <div className="lg:hidden">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-[1px] flex-1 bg-[#B6CBEB]" />
          <h2 className="font-display font-extrabold text-[#0A2259] text-base sm:text-lg whitespace-nowrap">
            {siteSettings.mobileBrandsTitle || 'Our Business Divisions'}
          </h2>
          <div className="h-[1px] flex-1 bg-[#B6CBEB]" />
        </div>

        {/* Row 1: Tech, Fashion, Beauty */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {topThree.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => onOpenDivision(brand.id)}
                className="group rounded-2xl overflow-hidden bg-white flex flex-col shadow-sm border border-[#C9D9F0] hover:border-[#89ADE6] transition-colors cursor-pointer"
              >
                <div className="relative w-full aspect-[520/588] overflow-hidden">
                  <img
                    src={brand.image}
                    alt={`${brand.name} — ${brand.categoryLabel}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-full px-1.5 pt-2 pb-1.5 bg-white border-t border-[#E6EEF9] flex flex-col items-center text-center gap-1">
                  <p className="font-display font-extrabold text-[11px] sm:text-xs text-[#0A2259] truncate w-full">
                    {brand.name}
                  </p>
                  {brand.showCardCaption && (
                    <p className="text-[9px] text-slate-500 truncate w-full">
                      {brand.categoryLabel}
                    </p>
                  )}
                  <span
                    className={`w-full inline-flex items-center justify-center gap-1 py-1 rounded-full text-white text-[10px] font-bold shadow-xs whitespace-nowrap ${
                      EXPLORE_BTN_STYLES[brand.id]
                    }`}
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-2.5 h-2.5" />
                  </span>
                </div>
              </button>
          ))}
        </div>

        {/* Row 2: Care & Home */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-2.5">
          {bottomTwo.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => onOpenDivision(brand.id)}
                className="group rounded-2xl overflow-hidden bg-white flex flex-col shadow-sm border border-[#C9D9F0] hover:border-[#89ADE6] transition-colors cursor-pointer"
              >
                <div className="relative w-full aspect-[520/588] overflow-hidden">
                  <img
                    src={brand.image}
                    alt={`${brand.name} — ${brand.categoryLabel}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-full px-2.5 pt-2 pb-2 bg-white border-t border-[#E6EEF9] flex flex-col items-center text-center gap-1.5">
                  <p className="font-display font-extrabold text-xs sm:text-sm text-[#0A2259] truncate w-full">
                    {brand.name}
                  </p>
                  {brand.showCardCaption && (
                    <p className="text-[10px] text-slate-500 truncate w-full">
                      {brand.categoryLabel}
                    </p>
                  )}
                  <span
                    className={`w-full inline-flex items-center justify-center gap-1 py-1.5 rounded-full text-white text-[11px] font-bold shadow-xs whitespace-nowrap ${
                      EXPLORE_BTN_STYLES[brand.id]
                    }`}
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
          ))}
        </div>
      </div>

      {/* Desktop Layout: Floating White "Our Brands" Card with Brand Name Below Each Card */}
      <div className="hidden lg:block bg-white/95 backdrop-blur-sm rounded-2xl border border-[#D0DFF4] shadow-[0_10px_30px_-8px_rgba(10,34,89,0.1)] p-4">
        <div className="grid grid-cols-12 gap-3.5 items-stretch">
          <div className="col-span-2 flex flex-col items-start justify-center gap-3 px-2">
            <div>
              <h2 className="font-display font-extrabold text-[#0A2259] text-2xl leading-tight">
                {siteSettings.brandsTitle || 'Our Brands'}
              </h2>
              <p className="text-[13px] text-slate-600 mt-1 leading-snug">
                {siteSettings.brandsSubtitle || 'Explore Our Specialized Brands'}
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreAllProducts}
              title="Browse Featured Products"
              aria-label="Browse featured products"
              className="w-10 h-10 rounded-full border border-[#DCE5F2] bg-[#F4F8FF] hover:bg-[#0052CC] text-[#0052CC] hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="col-span-10 grid grid-cols-5 gap-3">
            {visibleBrands.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => onOpenDivision(brand.id)}
                  className="group rounded-2xl overflow-hidden bg-white flex flex-col w-full transition-colors duration-150 cursor-pointer border border-[#C9D9F0] hover:border-[#89ADE6] shadow-xs hover:shadow-md"
                >
                  <div className="w-full aspect-[520/588] overflow-hidden">
                    <img
                      src={brand.image}
                      alt={`${brand.name} — ${brand.categoryLabel}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-full px-2 py-2.5 bg-white border-t border-[#E6EEF9] text-center">
                    <p className="font-display font-extrabold text-[13px] text-[#0A2259] group-hover:text-[#0052CC] transition-colors truncate">
                      {brand.name}
                    </p>
                    {brand.showCardCaption && (
                      <p className="text-[10.5px] text-slate-500 truncate mt-0.5">
                        {brand.categoryLabel}
                      </p>
                    )}
                  </div>
                </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
