import React, { useState } from 'react';
import {
  Gem,
  Zap,
  Headphones,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  Truck,
} from 'lucide-react';

import { PromoBannerConfig, SiteSettings } from '../data/catalog';

const TRUST_FEATURES = [
  { icon: Gem, labelTop: 'Premium', labelBottom: 'Quality' },
  { icon: Zap, labelTop: 'Fast', labelBottom: 'Delivery' },
  { icon: Headphones, labelTop: 'Dedicated', labelBottom: 'Support' },
  { icon: ShieldCheck, labelTop: 'Secure', labelBottom: 'Payment' },
  { icon: RotateCcw, labelTop: 'Easy', labelBottom: 'Return' },
];

const MOBILE_TRUST_ROW = [
  { icon: ShieldCheck, labelTop: 'Trusted', labelBottom: 'Brand' },
  { icon: Truck, labelTop: 'Fast', labelBottom: 'Delivery' },
  { icon: Headphones, labelTop: 'Dedicated', labelBottom: 'Support' },
  { icon: RotateCcw, labelTop: 'Easy', labelBottom: 'Return' },
  { icon: Gem, labelTop: 'Premium', labelBottom: 'Quality' },
];

interface TrustAndCommunityProps {
  promoBanner: PromoBannerConfig;
  siteSettings: SiteSettings;
  showPromoBanner: boolean;
  showTrustAndCommunity: boolean;
  onSubscribeEmail?: (email: string) => void;
  onShopPromo?: () => void;
}

export const TrustAndCommunity: React.FC<TrustAndCommunityProps> = ({
  promoBanner,
  siteSettings,
  showPromoBanner,
  showTrustAndCommunity,
  onSubscribeEmail,
  onShopPromo,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
    onSubscribeEmail?.(trimmed);
    setEmail('');
  };

  if (!showPromoBanner && !showTrustAndCommunity) return null;

  const isCustomPromo = promoBanner.displayMode === 'custom-image';
  const showPromoDesktop = isCustomPromo || Boolean(promoBanner.showOnDesktop);

  return (
    <section
      aria-label="Why Choose Karomi and Promotions"
      className="max-w-[1280px] mx-auto px-3 sm:px-4 pt-2 sm:pt-4 pb-6 sm:pb-10 space-y-3 sm:space-y-5"
    >
      {/* Promotional Banner (Mobile always, and Desktop when custom-image or enabled) */}
      {showPromoBanner && (
        <div className={showPromoDesktop ? 'block' : 'lg:hidden'}>
          {isCustomPromo ? (
            <button
              type="button"
              onClick={onShopPromo}
              aria-label={promoBanner.headline || 'Special Promotional Offer'}
              className="block w-full rounded-2xl overflow-hidden border border-[#D0DFF4] shadow-[0_8px_24px_rgba(10,34,89,0.1)] hover:border-[#89ADE6] bg-white transition-colors cursor-pointer group"
            >
              <img
                src={promoBanner.image}
                alt={promoBanner.headline || 'Special Promotional Offer'}
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[340px] object-contain mx-auto block transition-transform duration-300 group-hover:scale-[1.006]"
              />
            </button>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-[#C9D9F0] bg-gradient-to-r from-[#071D52] via-[#0D46B8] to-[#F3F8FF] shadow-[0_8px_24px_rgba(10,34,89,0.12)] p-3.5 sm:p-5 lg:px-8 lg:py-6 grid grid-cols-12 items-center gap-2 sm:gap-4">
              {/* Left Offer Text */}
              <div className="col-span-5 text-white z-10">
                <p className="text-xs sm:text-sm font-semibold text-sky-100 leading-none">
                  {promoBanner.kicker}
                </p>
                <p className="font-display font-extrabold text-[22px] sm:text-3xl lg:text-4xl text-[#FACC15] leading-tight mt-0.5">
                  {promoBanner.headline}
                </p>
                <p className="text-[10px] sm:text-xs lg:text-sm text-sky-100/90 mt-0.5">
                  {promoBanner.subtitle}
                </p>
                <button
                  type="button"
                  onClick={onShopPromo}
                  className="mt-2.5 sm:mt-3.5 inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#F97316] text-white text-[10px] sm:text-xs font-bold shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <span>{promoBanner.ctaLabel}</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>

              {/* Middle Shopping Cart with Gifts */}
              <div className="col-span-3 flex items-center justify-center z-10">
                <img
                  src={promoBanner.image}
                  alt="Special Gift Offers"
                  referrerPolicy="no-referrer"
                  className="w-full max-w-[100px] lg:max-w-[150px] h-auto object-contain rounded-lg"
                />
              </div>

              {/* Right 3 Checkmark Guarantees */}
              <div className="col-span-4 space-y-1.5 lg:space-y-2.5 z-10 pl-1 sm:pl-4">
                {promoBanner.highlights.map((text) => (
                  <div key={text} className="flex items-center gap-1.5 sm:gap-2">
                    <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#0052CC] text-white flex items-center justify-center text-[8px] sm:text-[10px] font-bold shrink-0">
                      ✓
                    </span>
                    <span className="text-[10px] sm:text-xs lg:text-sm font-bold text-[#0A2259] leading-tight">
                      {text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile 5-Icon Trust Strip */}
      {showTrustAndCommunity && (
        <div className="lg:hidden bg-white rounded-2xl border border-[#D0DFF4] shadow-xs px-2 py-3 grid grid-cols-5 divide-x divide-slate-200">
          {MOBILE_TRUST_ROW.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.labelTop}
                className="flex flex-col items-center text-center px-1"
              >
                <Icon className="w-5 h-5 text-[#0A2259] mb-1" />
                <p className="text-[9.5px] sm:text-xs font-bold text-[#0A2259] leading-tight">
                  {item.labelTop}
                  <br />
                  {item.labelBottom}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Desktop Layout: Why Choose Karomi? + Join Our Community */}
      {showTrustAndCommunity && (
        <div className="hidden lg:grid bg-white rounded-2xl border border-[#D0DFF4] shadow-[0_10px_30px_-10px_rgba(10,34,89,0.1)] overflow-hidden grid-cols-12 items-stretch">
          <div className="col-span-8 p-7 flex items-center justify-between gap-6">
            <div className="shrink-0 max-w-[190px]">
              <h2 className="font-display font-extrabold text-[#0A2259] text-2xl leading-tight">
                {siteSettings.whyTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {siteSettings.whySubtitle}
              </p>
            </div>

            <div className="grid grid-cols-5 divide-x divide-slate-200 flex-1">
              {TRUST_FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.labelTop}
                    className="flex flex-col items-center text-center px-2 py-1"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#F0F6FF] text-[#0052CC] flex items-center justify-center mb-2">
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-[#0A2259] leading-tight">
                      {item.labelTop}
                      <br />
                      {item.labelBottom}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="col-span-4 relative bg-gradient-to-br from-[#062364] via-[#093287] to-[#0D43AA] text-white p-6 flex items-center justify-between gap-3 overflow-hidden">
            <div className="relative z-10 flex-1 min-w-0">
              <h3 className="font-display font-bold text-xl leading-snug">
                {siteSettings.newsletterTitle}
              </h3>
              <p className="text-xs text-sky-100/90 mt-0.5">
                {siteSettings.newsletterSubtitle}
              </p>

              {subscribed ? (
                <div className="mt-3.5 inline-flex items-center gap-2 bg-white/15 border border-white/25 rounded-full px-3.5 py-2 text-xs font-semibold text-white">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>Subscribed! Watch your inbox for offers.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-3.5">
                  <div className="flex items-center bg-white rounded-full p-1 shadow-md max-w-[300px]">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Your Email Address"
                      aria-label="Your Email Address"
                      className="w-full min-w-0 bg-transparent px-3 py-1.5 text-xs text-[#0A2259] placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#F97316] hover:brightness-110 text-white text-xs font-bold shrink-0 transition-all cursor-pointer"
                    >
                      Subscribe
                    </button>
                  </div>
                  {error && <p className="text-[11px] text-amber-300 mt-1.5">{error}</p>}
                </form>
              )}
            </div>

            <div className="w-28 shrink-0 self-end -mb-6 -mr-4">
              <img
                src={siteSettings.communityImage || '/assets/karomi/community-woman.png'}
                alt="Shopper holding Karomi bags"
                referrerPolicy="no-referrer"
                className="w-full h-28 object-cover object-top rounded-tl-xl"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
