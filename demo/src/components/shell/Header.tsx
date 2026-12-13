'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import {
  UserCheck,
  Clock,
  Bell,
  Menu,
  Building2,
} from 'lucide-react';
import { UserRole } from '@/types/store';

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const {
    state,
    selectedBranch,
    activeShift,
    setSelectedBranchId,
    setCurrentRole,
    markNotificationRead,
  } = useStore();

  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <header className="min-h-16 bg-slate-900/95 border-b border-slate-800 px-3 sm:px-4 py-2 sm:py-0 flex flex-wrap items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30 backdrop-blur-md">
      {/* Left / Start: Mobile Menu Toggle & Brand */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          aria-label="القائمة الجانبية"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-900/30 font-black text-lg group-hover:scale-105 transition-transform">
            M
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Mobile Store
              </span>
              <span className="text-xs px-1.5 py-0.2 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded font-bold">
                ERP
              </span>
            </div>
            <p className="text-[11px] text-slate-400">نظام إدارة نقاط البيع ومختبر الصيانة</p>
          </div>
        </Link>
      </div>

      {/* Middle & Right: Branch Selector, Role Selector, Active Shift, Notifications */}
      <div className="flex w-full min-w-0 items-center gap-1.5 sm:w-auto sm:justify-end sm:gap-3">
        {/* Branch Selector */}
        <div className="relative min-w-0 flex-[1.15] sm:flex-none">
          <select
            value={state.selectedBranchId}
            onChange={(e) => setSelectedBranchId(e.target.value)}
            aria-label="اختيار الفرع"
            className="w-full max-w-full bg-slate-800/90 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[10px] sm:text-xs rounded-lg px-1.5 sm:px-2.5 py-1.5 sm:pr-7 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer font-medium sm:w-auto"
          >
            {state.branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <Building2 className="hidden sm:block w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Role Selector */}
        <div className="relative min-w-0 flex-1 sm:flex-none">
          <select
            value={state.currentRole}
            onChange={(e) => setCurrentRole(e.target.value as UserRole)}
            aria-label="اختيار صلاحية المستخدم"
            className="w-full max-w-full bg-slate-800/90 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] sm:text-xs rounded-lg px-2 py-1.5 pr-2.5 sm:pr-7 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer font-medium sm:w-auto"
          >
            <option value="cashier">كاشير (Ahmed Cashier)</option>
            <option value="manager">مدير الفرع (Store Manager)</option>
          </select>
          <UserCheck className="hidden sm:block w-3.5 h-3.5 text-cyan-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Active Shift Indicator */}
        <Link
          href="/shifts"
          className="hidden md:flex items-center gap-2 px-2.5 py-1.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs transition-colors"
          title="عرض تفاصيل الوردية والمطابقة النقدية"
        >
          <Clock className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <div className="text-right">
            <span className="text-slate-300 font-medium">
              {activeShift ? `وردية #${activeShift.shift_number}` : 'لا توجد وردية'}
            </span>
            <span className="text-[10px] text-emerald-400 mr-1.5 font-bold">
              {activeShift ? 'مفتوحة' : 'مغلقة'}
            </span>
          </div>
        </Link>

        {/* Notifications Dropdown */}
        <div className="relative shrink-0">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 relative transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500"
            title="الإشعارات والتنبيهات"
            aria-label="الإشعارات والتنبيهات"
            aria-expanded={showNotifications}
            aria-haspopup="true"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute left-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3 z-50 text-right animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white">مركز التنبيهات</span>
                <span className="text-[10px] text-slate-400">{unreadCount} غير مقروء</span>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {state.notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => markNotificationRead(notif.id)}
                    className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                      notif.read
                        ? 'bg-slate-950/40 border-slate-800/60 opacity-60'
                        : 'bg-slate-800/80 border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-slate-200">{notif.title}</span>
                      <span className="text-[10px] text-slate-400">{notif.timestamp.split(' ')[1]}</span>
                    </div>
                    <p className="text-slate-300 text-[11px] leading-relaxed">{notif.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
