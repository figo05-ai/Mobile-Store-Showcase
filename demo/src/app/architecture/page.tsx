'use client';

import React from 'react';
import {
  Layers,
  Server,
  ShieldAlert,
  Cpu,
  Database,
  Radio,
  FileCode,
  CheckCircle2,
  HardDrive,
  Workflow,
  Sparkles,
  Barcode,
  Split,
  Clock,
  Landmark,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function ArchitecturePage() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <Layers className="w-8 h-8 text-cyan-400" />
          <span>هندسة النظام والتوثيق التقني (Architecture & Engineering)</span>
        </h1>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          نظرة معمارية تفصيلية على بنية نظام <strong>Mobile Store POS/ERP</strong> الأصلي كمنظومة تشغيل محلية على خوادم Windows Server وكيف تمت محاكاته كـ Virtual Twin تفاعلي مستقل.
        </p>
      </div>

      {/* Comparison: Original Architecture vs Virtual Twin Demo */}
      <Card className="border-cyan-900/50 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/20 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-black text-white">
            المقارنة المعمارية: المنظومة الأصلية مقابل المعرض التفاعلي
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                <th className="p-3 font-semibold">البُعد الهندسي</th>
                <th className="p-3 font-semibold text-amber-400">نظام Mobile Store الفعلي (Production)</th>
                <th className="p-3 font-semibold text-cyan-400">المعرض التفاعلي (Portfolio Showcase)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              <tr>
                <td className="p-3 font-sans font-bold text-slate-300">بيئة التشغيل</td>
                <td className="p-3 text-slate-200">On-Premise Windows 10/11 & Windows Server</td>
                <td className="p-3 text-cyan-300">Vercel Edge / Static HTML & JS Export</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-bold text-slate-300">محرك الواجهة (Frontend)</td>
                <td className="p-3 text-slate-200">Laravel Blade + Livewire v3 + Filament v3 + Alpine.js</td>
                <td className="p-3 text-cyan-300">Next.js 14 (App Router) + React 18 + Tailwind CSS</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-bold text-slate-300">تطبيق سطح المكتب</td>
                <td className="p-3 text-slate-200">Electron 31.0.0 Desktop Client + Windows DPAPI</td>
                <td className="p-3 text-cyan-300">Responsive Web Twin (Desktop 1440px / Mobile 390px)</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-bold text-slate-300">خادم الويب والتطبيق</td>
                <td className="p-3 text-slate-200">FrankenPHP (Go Caddy Engine + PHP 8.3 NTS)</td>
                <td className="p-3 text-cyan-300">Client-Side SPA Architecture (Zero Backend Server)</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-bold text-slate-300">قاعدة البيانات</td>
                <td className="p-3 text-slate-200">MySQL 8.0 Embedded Community (InnoDB ACID)</td>
                <td className="p-3 text-cyan-300">Client-Side Shared State + LocalStorage Snapshot</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-bold text-slate-300">إدارة الخدمة بالنظام</td>
                <td className="p-3 text-slate-200">WinSW v2.12.0 (Windows Service Wrapper)</td>
                <td className="p-3 text-cyan-300">Stateless Serverless Static Delivery</td>
              </tr>
              <tr>
                <td className="p-3 font-sans font-bold text-slate-300">تكامل الأجهزة الطرفية</td>
                <td className="p-3 text-slate-200">Win32 Print Spooler / ESC/POS Hardware Drivers</td>
                <td className="p-3 text-cyan-300">SVG/Canvas Virtual Receipt & Web Audio Laser Beep</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Highlight 1: Dual-Track Serialized IMEI Architecture */}
      <Card className="border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Barcode className="w-5 h-5 text-amber-400" />
          <h2 className="text-base font-bold text-white">
            1. إدارة المخزون الثنائية وتتبع السيريال (Dual-Track IMEI Architecture)
          </h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          يفصل النظام المخزون بشكل صارم إلى مسارين مختلفين:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
          <div className="p-4 bg-slate-950 border border-amber-900/40 rounded-xl space-y-2">
            <span className="font-bold text-amber-400 block">
              الأجهزة المتسلسلة (requires_imei = true):
            </span>
            <p className="text-slate-400 leading-relaxed">
              تتبع منفرد لكل هاتف ذكي أو جهاز لوحي برقم تسلسلي مكون من 15 رقماً. يبدأ من فاتورة الشراء مع المورد، مروراً بحجز السيريال داخل سلة الكاشير، وحتى توثيقه بالفاتورة وحساب تاريخ انتهاء الضمان آلياً (مدة الضمان بالشهور × 30 يوماً).
            </p>
          </div>
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
            <span className="font-bold text-cyan-400 block">
              الملحقات التراكمية (requires_imei = false):
            </span>
            <p className="text-slate-400 leading-relaxed">
              إدارة كميات مجمعة للأصناف الاستهلاكية كالشواحن والكابلات وسماعات الأذن. يتم الخصم والإضافة بالكميات العددية عبر الفروع، مع تنبيهات لحظية فور هبوط الرصيد عن حد إعادة الطلب (Reorder Point).
            </p>
          </div>
        </div>
      </Card>

      {/* Highlight 2: Idempotent POS Checkout */}
      <Card className="border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Split className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-white">
            2. صمام الأمان وتفادي الازدواجية عند الدفع (Checkout Idempotency Pipeline)
          </h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          في بيئات البيع بالتجزئة السريعة، قد يضغط الكاشير مرتين متتاليتين على زر "تأكيد الدفع" تحت ضغط طوابير العملاء. لمنع إنشاء فاتورتين مكررتين أو خصم المخزون مرتين:
        </p>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-2 font-mono">
          <div className="text-slate-400">
            1. يتم توليد مفتاح فريد RFC 4122 UUID (<span className="text-cyan-400">idempotency_key</span>) عند بدء عملية البيع.
          </div>
          <div className="text-slate-400">
            2. يتم التحقق من وجود المفتاح في جدول العمليات المعالجة قبل فتح المعاملة المالية.
          </div>
          <div className="text-slate-400">
            3. إذا أُعيد إرسال نفس الطلب، يتم رفضه فوراً مع الحفاظ على سلامة الرصيد المحاسبي والمخزني.
          </div>
        </div>
      </Card>

      {/* Highlight 3: 5-Stage Repair State Machine */}
      <Card className="border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Workflow className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-white">
            3. آلة الحالة التشخيصية لمختبر الصيانة (5-Stage Diagnostic Lifecycle)
          </h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          يرتبط مختبر الصيانة ارتباطاً وثيقاً مع الكاشير والمخزون وفق آلة حالة صارمة تمنع الانتقال غير المنطقي:
        </p>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-center">
          <span className="p-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-300">
            1. الاستلام (عربون + ملصق REP)
          </span>
          <span className="text-cyan-400">←</span>
          <span className="p-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-300">
            2. الفحص المخبري
          </span>
          <span className="text-cyan-400">←</span>
          <span className="p-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-300">
            3. صرف قطع الغيار
          </span>
          <span className="text-cyan-400">←</span>
          <span className="p-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-300">
            4. جاهز للتسليم
          </span>
          <span className="text-cyan-400">←</span>
          <span className="p-2 bg-emerald-950 border border-emerald-700 rounded-lg text-emerald-400">
            5. التسليم والتحصيل
          </span>
        </div>
        <p className="text-[11px] text-slate-400 font-sans">
          * ميزة استرداد المخزون التلقائي (Automatic Stock Restitution): في حال إلغاء العميل لأمر الصيانة بعد تخصيص الشاشة أو البطارية، يقوم النظام تلقائياً بإعادة القطع إلى رصيد الفرع بدون تدخل يدوي.
        </p>
      </Card>

      {/* Highlight 4: Shifts & Cash Variance Audit */}
      <Card className="border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-400" />
          <h2 className="text-base font-bold text-white">
            4. رقابة عهدة الكاشير وتدقيق العجز والزيادة (Anti-Shrinkage Shift Audit)
          </h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          يعتمد النظام معادلة رياضية فورية تحسب الرصيد المتوقع بالدرج لحظة بلحظة:
        </p>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-center text-xs font-mono text-cyan-400 font-bold">
          الرصيد المتوقع = عهدة الافتتاح + المبيعات النقدية + عربونات وتحصيلات الصيانة - المصروفات النثرية
        </div>
        <p className="text-xs text-slate-400 leading-relaxed font-sans">
          عند إغلاق الوردية، يُلزم الكاشير بإدخال العد الفعلي بدون إطلاعه المسبق على الفارق. يقارن النظام العد الفعلي بالمتوقع ويحدد الفارق بدقة: متطابق، عجز (Deficit)، أو زيادة (Surplus)، ويوثق ذلك في سجل التدقيق الأمني.
        </p>
      </Card>

      {/* Highlight 5: Multi-Treasury Cash Consistency */}
      <Card className="border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Landmark className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-white">
            5. الاتساق المالي متعدد الصناديق (Multi-Treasury Balance Consistency)
          </h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          تدار السيولة عبر صناديق مستقلة (درج الكاشير، الخزينة المركزية، الحساب البنكي). تخضع التحويلات لنمط القيد المزدوج: خصم من جهة وإيداع في جهة أخرى داخل نفس المعاملة، مع منع سحب مبالغ تتجاوز الرصيد المتاح لمنع الأرصدة السالبة.
        </p>
      </Card>

      {/* Production Deployment Architecture: WinSW + FrankenPHP + UDP LAN */}
      <Card className="border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Server className="w-5 h-5 text-slate-300" />
          <h2 className="text-base font-bold text-white">
            6. بيئة تشغيل الخادم والشبكة المحلية في بيئة الإنتاج (Windows On-Premise Stack)
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-sans">
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
            <span className="font-bold text-white block">WinSW Service Daemon</span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              تشغيل خادم FrankenPHP كخدمة خلفية على Windows بدون الحاجة لتسجيل دخول مستخدم، مع إعادة التشغيل التلقائي عند التعطل.
            </p>
          </div>
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
            <span className="font-bold text-white block">UDP LAN Auto-Discovery</span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              بث رسائل دورية على منفذ UDP 45888 لاكتشاف الأجهزة الطرفية وماكينات الكاشير على الشبكة المحلية بدون إعداد IP يدوي.
            </p>
          </div>
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
            <span className="font-bold text-white block">10-Phase Rollback Engine</span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              محرك ترقية واسترجاع آلي يأخذ لقطة كاملة لقاعدة بيانات MySQL قبل أي ترقية ويعيدها فوراً عند فشل أي خطوة.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
