import React from 'react';
import { BrandId } from '../data/catalog';
import { sanitizeImageUrl } from '../utils/urlSecurity';

interface KaromiLogoProps {
  variant?: 'header' | 'footer';
  className?: string;
  src?: string;
  alt?: string;
}

export const KaromiLogo: React.FC<KaromiLogoProps> = ({
  variant = 'header',
  className = '',
  src = '/assets/karomi/logo-karomi.png',
  alt = 'Karomi Group',
}) => {
  const safeSrc = sanitizeImageUrl(src, '/assets/karomi/logo-karomi.png');
  const img = (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      decoding="async"
      fetchPriority="high"
      className={`object-contain select-none ${className}`}
    />
  );

  if (variant === 'footer') {
    return (
      <div className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-sm">
        {img}
      </div>
    );
  }

  return img;
};

interface BrandMarkProps {
  brandId: BrandId;
  subLabel: string;
}

export const BrandHeaderMark: React.FC<BrandMarkProps> = ({ brandId, subLabel }) => {
  const subColors: Record<BrandId, string> = {
    tech: 'text-[#0052CC]',
    fashion: 'text-[#EA580C]',
    beauty: 'text-[#DB2777]',
    care: 'text-[#15803D]',
    'home-living': 'text-[#EA580C]',
  };

  return (
    <div className="flex flex-col items-center leading-none select-none">
      <div className="flex items-center gap-0.5">
        {/* Stylized K Swoosh */}
        <svg viewBox="0 0 36 30" className="w-6 h-5 shrink-0" aria-hidden="true">
          <path
            d="M4 25 C2 16, 12 7, 29 5 C20 10, 12 17, 13 24 Z"
            fill={brandId === 'care' ? '#16A34A' : '#FF7A00'}
          />
          <path d="M11 3 L18 3 L12 25 L6 25 Z" fill="#0066FF" />
          <path d="M14 14 L25 5 L28 9 L16 17 L26 27 L20 27 Z" fill="#0A2259" />
        </svg>
        <span className="font-display font-extrabold text-[19px] tracking-tight text-[#0A2259]">
          aromi
        </span>
      </div>
      <span
        className={`font-display font-extrabold text-[12px] tracking-[0.12em] uppercase mt-0.5 ${subColors[brandId]}`}
      >
        {subLabel}
      </span>
    </div>
  );
};
