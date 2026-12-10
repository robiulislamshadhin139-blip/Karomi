import React from 'react';
import { Home, LayoutGrid, Heart, User, MoreHorizontal } from 'lucide-react';
import { CustomerProfile } from '../data/catalog';

export type MobileTab = 'home' | 'categories' | 'wishlist' | 'account' | 'more';

interface MobileBottomNavProps {
  activeTab: MobileTab;
  wishlistCount: number;
  currentUser?: CustomerProfile | null;
  onSelectTab: (tab: MobileTab) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  wishlistCount,
  currentUser,
  onSelectTab,
}) => {
  const items: Array<{
    id: MobileTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'categories', label: 'Categories', icon: LayoutGrid },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, badge: wishlistCount },
    {
      id: 'account',
      label: currentUser ? currentUser.displayName?.split(' ')[0] || 'Account' : 'Account',
      icon: User,
    },
    { id: 'more', label: 'More', icon: MoreHorizontal },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/98 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(10,34,89,0.08)]"
    >
      <div className="grid grid-cols-5 h-full max-w-md mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                isActive ? 'text-[#0052CC]' : 'text-slate-600 hover:text-[#0A2259]'
              }`}
            >
              <div className="relative">
                {item.id === 'account' && currentUser?.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName}
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full object-cover border border-[#0052CC]/40"
                  />
                ) : (
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.9]'}`} />
                )}
                {item.id === 'account' && currentUser && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
                )}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#FF6B00] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="leading-none max-w-[64px] truncate">{item.label}</span>
              {isActive && (
                <span
                  className="absolute bottom-0.5 w-8 h-0.5 rounded-full bg-[#0052CC]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
