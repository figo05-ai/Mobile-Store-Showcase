'use client';

import React from 'react';
import {
  Layers,
  Sparkles,
  Barcode,
  Split,
  Workflow,
  Clock,
  Landmark,
  ShieldAlert,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';

export default function ArchitecturePage() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <Layers className="w-8 h-8 text-cyan-400" />
          <span>هندسة النظام وحدود المعرض (Architecture &amp; Showcase Boundary)</span>
        </h1>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          شرح لحدود هذا المعرض المستقل وبنية تطبيقه التفاعلي. المنتج الأصلي تطبيق نقاط بيع سطح مكتب
          تجاري منفصل؛ لا يتضمن هذا المستودع شيفرته المصدرية ولا بنية نشره الداخلية.
        </p>
      </div>

      {/* Comparison: Commercial Product vs Independent Showcase */}
      <Card className="border-cyan-900/50 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/20">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-black text-white">
            المنتج التجاري مقابل هذا المعرض
          </h2>
        </div>
        <p className="mt-2 text-xs text-slate-400 leading-relaxed">
          هذا المعرض مستقل تماماً. يوضح الجدول الفرق في النطاق والغرض، لا تفاصيل التنفيذ الداخلي
          للمنتج التجاري.
        </p>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                <th className="p-3 font-semibold">البُعد</th>
                <th className="p-3 font-semibold text-amber-400">المنتج التجاري</th>
                <th className="p-3 font-semibold text-cyan-400">هذا المعرض</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              <tr>
                <td className="p-3 font-bold text-slate-300">نوع المنتج</td>
                <td className="p-3 text-slate-200">تطبيق نقاط بيع وإدارة متاجر لسطح المكتب</td>
                <td className="p-3 text-cyan-300">معرض ويب تفاعلي مستقل</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-slate-300">الكود المصدري</td>
                <td className="p-3 text-slate-200">غير مضمّن في هذا المستودع</td>
                <td className="p-3 text-cyan-300">Next.js / React داخل مجلد demo/</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-slate-300">بيئة التشغيل</td>
                <td className="p-3 text-slate-200">نشر سطح مكتب خاص بالمنتج التجاري</td>
                <td className="p-3 text-cyan-300">ملفات ثابتة تعمل في المتصفح</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-slate-300">البيانات</td>
                <td className="p-3 text-slate-200">بيانات تشغيل خاصة، غير منشورة</td>
                <td className="p-3 text-cyan-300">بيانات اصطناعية بالكامل</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-slate-300">الأجهزة الطرفية</td>
                <td className="p-3 text-slate-200">تكاملات إنتاجية غير مضمّنة هنا</td>
                <td className="p-3 text-cyan-300">معاينات طباعة وصوت داخل المتصفح</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-slate-300">المصادقة والصلاحيات</td>
                <td className="p-3 text-slate-200">جزء من المنتج التجاري غير المضمّن</td>
                <td className="p-3 text-cyan-300">محدد دور تجريبي فقط</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-slate-300">الغرض</td>
                <td className="p-3 text-slate-200">منتج تجاري مرخّص</td>
                <td className="p-3 text-cyan-300">عرض أعمال وتقييم هندسي</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
          لا يحاول هذا المعرض إعادة بناء المنتج التجاري أو استنساخ بنيته الداخلية. التفاصيل
          التشغيلية للمنتج الأصلي خارج نطاق النشر العام.
        </p>
      </Card>

      {/* Highlight 1: Dual-Track Serialized IMEI Architecture */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Barcode className="w-5 h-5 text-amber-400" />
            <span>1. إدارة المخزون الثنائية وتتبع السيريال (Dual-Track IMEI)</span>
          </CardTitle>
        </CardHeader>
        <p className="text-xs text-slate-300 leading-relaxed">
          يفصل المعرض المخزون إلى مسارين داخل نفس الحالة المشتركة:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mt-4">
          <div className="p-4 bg-slate-950 border border-amber-900/40 rounded-xl space-y-2">
            <span className="font-bold text-amber-400 block">
              الأجهزة المتسلسلة (requires_imei = true)
            </span>
            <p className="text-slate-400 leading-relaxed">
              تتبع منفرد لكل هاتف أو جهاز لوحي برقم تسلسلي مكوّن من 15 رقماً. يُحجز السيريال داخل
              السلة، ثم يُوثّق بالفاتورة، ويُحسب تاريخ انتهاء الضمان بإضافة عدد شهور الضمان إلى تاريخ
              البيع.
            </p>
          </div>
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
            <span className="font-bold text-cyan-400 block">
              الملحقات التراكمية (requires_imei = false)
            </span>
            <p className="text-slate-400 leading-relaxed">
              إدارة كميات مجمعة للأصناف غير المتسلسلة. تُخصم الكميات من رصيد الفرع، ويظهر تنبيه
              عندما يهبط الرصيد إلى حد إعادة الطلب أو أقل.
            </p>
          </div>
        </div>
      </Card>

      {/* Highlight 2: Checkout Idempotency */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Split className="w-5 h-5 text-cyan-400" />
            <span>2. منع ازدواجية الدفع (Checkout Idempotency)</span>
          </CardTitle>
        </CardHeader>
        <p className="text-xs text-slate-300 leading-relaxed">
          لمنع إنشاء فاتورتين أو خصم المخزون مرتين عند تكرار الضغط على زر الدفع:
        </p>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-2 mt-3">
          <div className="text-slate-400">
            1. تُولّد نافذة الدفع مفتاحاً بالصيغة{' '}
            <code className="text-cyan-400 font-mono">{'idem-<random>-<timestamp>'}</code>{' '}
            عند فتحها.
          </div>
          <div className="text-slate-400">
            2. يُخزَّن المفتاح في <span className="text-cyan-400 font-mono">processedCheckoutKeys</span>{' '}
            داخل حالة المتصفح بعد نجاح العملية.
          </div>
          <div className="text-slate-400">
            3. إعادة استخدام المفتاح نفسه تُرفض قبل إنشاء أي فاتورة أو تعديل للمخزون.
          </div>
        </div>
        <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
          هذا حارس على مستوى العميل داخل جلسة المتصفح، وليس ضماناً موزّعاً أو معاملة خادم.
        </p>
      </Card>

      {/* Highlight 3: Repair Lifecycle */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Workflow className="w-5 h-5 text-emerald-400" />
            <span>3. دورة حياة أمر الصيانة (Repair Lifecycle)</span>
          </CardTitle>
        </CardHeader>
        <p className="text-xs text-slate-300 leading-relaxed">
          المسار المتاح في واجهة المعرض:
        </p>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-center mt-3">
          <span className="p-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-300">
            1. الاستلام (received)
          </span>
          <span className="text-cyan-400">←</span>
          <span className="p-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-300">
            2. قيد الإصلاح (in_progress)
          </span>
          <span className="text-cyan-400">←</span>
          <span className="p-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-300">
            3. جاهز للتسليم (ready_for_delivery)
          </span>
          <span className="text-cyan-400">←</span>
          <span className="p-2 bg-emerald-950 border border-emerald-700 rounded-lg text-emerald-400">
            4. التسليم والتحصيل (delivered)
          </span>
        </div>
        <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
          يمكن إلغاء الأمر قبل التسليم. القيمة <span className="font-mono">diagnosed</span> معرّفة
          في نوع البيانات لكن لا توجد واجهة تنقل إليها. ترتيب الانتقالات تفرضه الواجهة، وليس مزوّد
          الحالة.
        </p>
        <p className="mt-2 text-[11px] text-amber-400/90 leading-relaxed">
          قيد معروف: عند الإلغاء يعيد المعرض أول تخصيص مسجّل لكل قطعة غيار؛ التخصيصات المتكررة لنفس
          القطعة لا تُعاد بالكامل.
        </p>
      </Card>

      {/* Highlight 4: Shifts & Cash Variance */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Clock className="w-5 h-5 text-amber-400" />
            <span>4. مطابقة الوردية والفرق النقدي (Shift Reconciliation)</span>
          </CardTitle>
        </CardHeader>
        <p className="text-xs text-slate-300 leading-relaxed">
          يعرض المعرض الرصيد المتوقع للدرج ويحسب الفارق أثناء إدخال العد الفعلي:
        </p>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-center text-xs font-mono text-cyan-400 font-bold mt-3">
          الرصيد المتوقع = عهدة الافتتاح + المبيعات النقدية + عربونات وتحصيلات الصيانة − المصروفات
        </div>
        <p className="text-xs text-slate-400 leading-relaxed mt-3">
          عند الإغلاق يُسجَّل الفارق: متطابق، عجز، أو زيادة. إغلاق الوردية يسجل النتيجة ولا ينقل
          النقد بين الخزائن.
        </p>
      </Card>

      {/* Highlight 5: Multi-Treasury Consistency */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Landmark className="w-5 h-5 text-emerald-400" />
            <span>5. الاتساق المالي متعدد الخزائن (Multi-Treasury)</span>
          </CardTitle>
        </CardHeader>
        <p className="text-xs text-slate-300 leading-relaxed">
          تُدار السيولة عبر خزائن مستقلة (درج الكاشير، الخزينة المركزية، الحساب البنكي). تخضع
          التحويلات للتحقق من الرصيد، وتُنشئ قيدين متقابلين داخل نفس الحالة.
        </p>
      </Card>

      {/* Known limitations / boundary */}
      <Card className="border-amber-900/40 bg-amber-950/10">
        <CardHeader>
          <CardTitle className="text-amber-400">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>حدود المعرض والقواعد المعروفة</span>
          </CardTitle>
        </CardHeader>
        <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            <span className="min-w-0">
              لا يوجد خادم أو API أو قاعدة بيانات أو مصادقة حقيقية؛ الحالة في localStorage فقط.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            <span className="min-w-0">
              الأسعار تعرض ضريبة مشمولة، لكن لا يوجد محرك ضريبة منفصل أو حقل خصم فاتورة.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            <span className="min-w-0">
              خصم جهاز المبادلة متاح في نافذة الدفع؛ لا يوجد خصم على مستوى بند السلة.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            <span className="min-w-0">رمز المدير تجريبي ويقيّد حذف/تفريغ السلة فقط.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            <span className="min-w-0">
              الطباعة والباركود وصوت الماسح محاكاة داخل المتصفح، وليست تكاملات أجهزة.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            <span className="min-w-0">
              قيود الخزينة الناتجة عن المبيعات وعربونات/تحصيلات الصيانة وافتتاح الوردية تستخدم بيانات
              درج الفرع الرئيسي حتى عند اختيار فرع آخر؛ الأرصدة تُحدَّث للفرع المختار.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            <span className="min-w-0">سجل التدقيق والبيانات كلها اصطناعية وقابلة للتعديل من المتصفح.</span>
          </li>
        </ul>
      </Card>
    </div>
  );
}
