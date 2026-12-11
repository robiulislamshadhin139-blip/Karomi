import React from 'react';
import { Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { BrandInfo, PageId, SiteSettings } from '../data/catalog';
import { KaromiLogo } from './KaromiLogo';
import { InfoModalTopic } from './Header';
import { sanitizeMailtoHref, sanitizePhoneHref } from '../utils/urlSecurity';

interface FooterProps {
  brands: BrandInfo[];
  siteSettings: SiteSettings;
  onNavigatePage: (page: PageId) => void;
  onOpenInfoModal: (topic: InfoModalTopic) => void;
  onOpenAccount?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  brands,
  siteSettings,
  onNavigatePage,
  onOpenInfoModal,
  onOpenAccount,
}) => {
  const visibleBrands = brands.filter((b) => b.visible !== false);

  return (
    <footer className="relative bg-[#061844] text-white mt-2 md:mt-4 pb-14 md:pb-0 overflow-hidden">
      {/* Top Flowing Orange & Blue Wave Separator */}
      <div className="w-full bg-[#F6F9FE] leading-none">
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="w-full h-5 md:h-14 block"
          aria-hidden="true"
        >
          <path
            d="M0,45 C340,10 680,75 1040,35 C1240,15 1360,25 1440,38 L1440,80 L0,80 Z"
            fill="#F97316"
          />
          <path
            d="M0,55 C360,20 720,78 1090,42 C1260,24 1370,34 1440,46 L1440,80 L0,80 Z"
            fill="#0052CC"
          />
          <path
            d="M0,64 C390,30 760,82 1140,48 C1290,34 1380,44 1440,54 L1440,80 L0,80 Z"
            fill="#061844"
          />
        </svg>
      </div>

      {/* Ultra-Compact Mobile Footer */}
      <div className="md:hidden px-3.5 py-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <KaromiLogo
            variant="footer"
            src={siteSettings.logoUrl}
            alt={siteSettings.storeName}
            className="h-6 w-auto"
          />
          <a
            href={sanitizePhoneHref(siteSettings.phone)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-200 tabular-nums"
          >
            <Phone className="w-3 h-3 text-sky-300" />
            <span>{siteSettings.phone}</span>
          </a>
        </div>

        <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-300 border-t border-white/10 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenInfoModal('faqs')}
              className="hover:text-white cursor-pointer"
            >
              FAQs
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenInfoModal('shipping')}
              className="hover:text-white cursor-pointer"
            >
              Shipping
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenInfoModal('returns')}
              className="hover:text-white cursor-pointer"
            >
              Returns
            </button>
          </div>
          <span className="text-slate-400">{siteSettings.storeName}</span>
        </div>
      </div>

      {/* Full Desktop & Tablet Footer Grid */}
      <div className="hidden md:grid max-w-[1280px] mx-auto px-4 pt-6 pb-10 grid-cols-2 lg:grid-cols-12 gap-8">
        {/* Column 1: Brand Identity */}
        <div className="lg:col-span-3 flex flex-col items-start">
          <KaromiLogo
            variant="footer"
            src={siteSettings.logoUrl}
            alt={siteSettings.storeName}
            className="h-12 w-auto"
          />
          <p className="text-xs text-slate-300 mt-3 leading-relaxed">
            {siteSettings.footerTagline}
          </p>
          <div className="flex items-center gap-2.5 mt-4">
            <a
              href="#fb"
              onClick={(e) => {
                e.preventDefault();
                onOpenInfoModal('contact');
              }}
              aria-label="Facebook"
              className="w-8 h-8 rounded-full bg-[#1877F2] flex items-center justify-center text-xs font-bold hover:scale-110 transition-transform"
            >
              f
            </a>
            <a
              href="#yt"
              onClick={(e) => {
                e.preventDefault();
                onOpenInfoModal('gallery');
              }}
              aria-label="YouTube"
              className="w-8 h-8 rounded-full bg-[#FF0000] flex items-center justify-center text-xs font-bold hover:scale-110 transition-transform"
            >
              ▶
            </a>
            <a
              href="#tt"
              onClick={(e) => {
                e.preventDefault();
                onOpenInfoModal('gallery');
              }}
              aria-label="TikTok"
              className="w-8 h-8 rounded-full bg-black border border-white/25 flex items-center justify-center text-xs font-bold hover:scale-110 transition-transform"
            >
              ♪
            </a>
            <a
              href="#ig"
              onClick={(e) => {
                e.preventDefault();
                onOpenInfoModal('gallery');
              }}
              aria-label="Instagram"
              className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 flex items-center justify-center text-xs font-bold hover:scale-110 transition-transform"
            >
              ◎
            </a>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div className="lg:col-span-2">
          <h3 className="font-display font-bold text-sm text-white mb-3">Quick Links</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li>
              <button
                type="button"
                onClick={() => onNavigatePage('home')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenInfoModal('about')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigatePage('home')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                Our Brands
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigatePage('home')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                All Products
              </button>
            </li>
            {onOpenAccount && (
              <li>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="hover:text-orange-400 transition-colors cursor-pointer"
                >
                  My Account / Login
                </button>
              </li>
            )}
            <li>
              <button
                type="button"
                onClick={() => onOpenInfoModal('contact')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                Contact Us
              </button>
            </li>
          </ul>
        </div>

        {/* Column 3: Our Brands */}
        <div className="lg:col-span-2">
          <h3 className="font-display font-bold text-sm text-white mb-3">Our Brands</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {visibleBrands.map((brand) => (
              <li key={brand.id}>
                <button
                  type="button"
                  onClick={() => onNavigatePage(brand.id)}
                  className="hover:text-orange-400 transition-colors cursor-pointer"
                >
                  {brand.navLabel}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Customer Care */}
        <div className="lg:col-span-2">
          <h3 className="font-display font-bold text-sm text-white mb-3">Customer Care</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li>
              <button
                type="button"
                onClick={() => onOpenInfoModal('faqs')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                FAQs
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenInfoModal('shipping')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                Shipping Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenInfoModal('returns')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                Return Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenInfoModal('privacy')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenInfoModal('terms')}
                className="hover:text-orange-400 transition-colors cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
            </li>
          </ul>
        </div>

        {/* Column 5: Contact Info + Trusted Brand Laurel */}
        <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h3 className="font-display font-bold text-sm text-white mb-3">Contact Info</h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <a
                  href={sanitizePhoneHref(siteSettings.phone)}
                  className="hover:text-white tabular-nums"
                >
                  {siteSettings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <a href={sanitizeMailtoHref(siteSettings.email)} className="hover:text-white">
                  {siteSettings.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>{siteSettings.address}</span>
              </li>
            </ul>
          </div>

          {/* Trusted Brand Since 2025 Shield Crest */}
          <div className="flex flex-col items-center justify-center text-center px-3 py-2 rounded-xl bg-white/5 border border-white/10 shrink-0">
            <ShieldCheck className="w-8 h-8 text-white mb-1" />
            <p className="text-[11px] font-bold text-white leading-tight">Trusted Brand</p>
            <p className="text-[10px] text-amber-300 font-semibold">Since 2025</p>
          </div>
        </div>
      </div>

      {/* Bottom Wave Ribbon & Copyright (Desktop) */}
      <div className="hidden md:block relative border-t border-white/10 bg-[#041235]">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#FF6B00] via-[#0052CC] to-[#FF6B00]" />
        <div className="max-w-[1280px] mx-auto px-4 py-3.5 flex flex-row items-center justify-between gap-2 text-xs text-slate-300">
          <p>{siteSettings.copyrightText}</p>
          <p className="flex items-center gap-1">
            <span>Made with</span>
            <span className="text-rose-500" aria-label="love">
              ♥
            </span>
            <span>by Karomi</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
