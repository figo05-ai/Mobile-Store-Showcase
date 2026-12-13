'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Boxes,
  Wrench,
  Clock,
  Landmark,
  Layers,
  ChevronLeft,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  {
    name: 'نظرة عامة',
    subtitle: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    name: 'نقطة البيع (الكاشير)',
    subtitle: 'POS Terminal',
    href: '/pos',
    icon: ShoppingCart,
    highlight: true,
  },
  {
    name: 'المخزون والسيريال (IMEI)',
    subtitle: 'Inventory & Serials',
    href: '/inventory',
    icon: Boxes,
  },
  {
    name: 'مختبر الصيانة والأجهزة',
    subtitle: 'Repair Laboratory',
    href: '/repairs',
    icon: Wrench,
  },
  {
    name: 'ورديات الكاشير والمطابقة',
    subtitle: 'Cashier Shifts',
    href: '/shifts',
    icon: Clock,
  },
  {
    name: 'الخزائن والمالية',
    subtitle: 'Treasury & Finance',
    href: '/finance',
    icon: Landmark,
  },
  {
    name: 'هندسة النظام والتوثيق',
    subtitle: 'Architecture & Tech',
    href: '/architecture',
    icon: Layers,
  },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 right-0 z-40 h-screen w-64 bg-slate-900 border-l border-slate-800 flex flex-col justify-between p-4 transition-transform duration-200 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        )}
      >
        <div className="space-y-6">
          {/* Mobile Close Button */}
          <div className="flex items-center justify-between lg:hidden pb-3 border-b border-slate-800">
            <span className="text-sm font-bold text-white">قائمة التنقل</span>
            <button
              onClick={onClose}
              aria-label="إغلاق قائمة التنقل"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname?.startsWith(item.href + '/');

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => onClose()}
                  className={cn(
                    'group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all select-none',
                    isActive
                      ? 'bg-cyan-600/15 text-cyan-400 border border-cyan-500/30 shadow-md shadow-cyan-950/20'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        'w-5 h-5 transition-colors',
                        isActive
                          ? 'text-cyan-400'
                          : 'text-slate-500 group-hover:text-slate-300'
                      )}
                    />
                    <div className="text-right">
                      <div className="font-bold leading-tight">{item.name}</div>
                      <div className="text-[10px] text-slate-500 font-normal">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  {isActive && <ChevronLeft className="w-4 h-4 text-cyan-400 shrink-0" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info card */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
          <div className="flex items-center justify-between text-slate-300 font-semibold">
            <span>نسخة المحاكاة</span>
            <span className="text-cyan-400 font-mono">v1.0-DEMO</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            بناء هندسي مستقل لملف إنجازات فيلو (PHILOZZ Engineering Portfolio)
          </p>
        </div>
      </aside>
    </>
  );
}
