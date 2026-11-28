"use client";

import React, { useState } from "react";
import Link from "next/link";
import { GuidedTour, TourRole } from "@/components/GuidedTour";
import { PwaInstallPrompt } from "@/components/PwaInstallPrompt";
import { 
  Dumbbell, 
  Smartphone, 
  Play, 
  CheckCircle2, 
  Sparkles, 
  Compass, 
  ArrowRight, 
  ShieldCheck, 
  Layers, 
  Flame, 
  BrainCircuit, 
  WifiOff 
} from "lucide-react";

export default function TourPage() {
  const [activeTourRole, setActiveTourRole] = useState<TourRole | null>(null);

  return (
    <div className="min-h-screen bg-[#07060C] text-[#F5F5F5] font-sans selection:bg-[#D4F60B] selection:text-black" dir="rtl">
      {/* Header */}
      <header className="border-b border-[#24242B] bg-[#090A0A]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-black tracking-wider text-white">
                COACH<span className="text-[#D4F60B]">PR</span>
              </span>
            </Link>
            <span className="text-xs bg-[#111116] border border-[#24242B] text-zinc-400 px-2.5 py-1 rounded-full font-mono">
              Guided Tour v2.0
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-xs text-zinc-400 hover:text-white transition-colors hidden sm:block"
            >
              الذهاب للوحة التحكم
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl bg-[#D4F60B] text-black text-xs font-bold hover:bg-[#c3e20a] transition-all"
            >
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-4 py-12 md:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111116] border border-[#24242B] text-xs font-semibold text-[#D4F60B] mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            جولة تعريفية تفاعلية تفصيلية
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight mb-4">
            اكتشف كيف يغير <span className="text-[#D4F60B]">CoachPR</span> طريقة إدارتك وتدريبك
          </h1>
          <p className="text-zinc-400 text-sm md:text-base leading-relaxed">
            اختر دورك لتجربة جولة تفاعلية مدتها دقائق قليلة توضح لك كيفية بناء البرامج العلمية، متابعة الرياضيين، وتسهيل تجربة المتدرب في صالة الجيم.
          </p>
        </div>

        {/* Dual Tour Cards: Coach vs Athlete */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {/* Coach Tour Card */}
          <div className="bg-[#090A0A] border border-[#24242B] rounded-3xl p-6 md:p-8 flex flex-col justify-between hover:border-[#D4F60B]/40 transition-all group relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4F60B]/5 rounded-full blur-3xl pointer-events-none group-hover:bg-[#D4F60B]/10 transition-all" />
            
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-[#111116] border border-[#24242B] text-[#D4F60B] flex items-center justify-center">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <span className="text-xs font-mono font-bold text-[#D4F60B] bg-[#D4F60B]/10 border border-[#D4F60B]/20 px-3 py-1 rounded-full">
                  3 دقائق
                </span>
              </div>

              <h2 className="text-xl md:text-2xl font-black text-white mb-2">
                مسار المدرب (Coach Tour)
              </h2>
              <p className="text-zinc-400 text-xs md:text-sm leading-relaxed mb-6">
                شرح شامل لإدارة اللاعبين، بناء الـ Splits (3 إلى 7 أيام)، تطبيق أساليب FST-7 وNASM، ومراجعة الخطط مع ذكاء Megatron.
              </p>

              <div className="space-y-2.5 mb-8 text-xs text-zinc-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#D4F60B] shrink-0" />
                  <span>بناء برامج التدريب المتطورة والقوالب الخاصة بك</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#D4F60B] shrink-0" />
                  <span>فحص تعارضات الإصابات والأحمال عبر Megatron</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#D4F60B] shrink-0" />
                  <span>لوحة متابعة اللاعبين المعرضين للانقطاع (At-Risk)</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveTourRole("coach")}
              className="w-full py-3.5 rounded-2xl bg-[#D4F60B] text-black font-black text-xs md:text-sm hover:bg-[#c3e20a] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#D4F60B]/20"
            >
              <Play className="w-4 h-4 fill-current" />
              بدء جولة المدرب الآن
            </button>
          </div>

          {/* Athlete Tour Card */}
          <div className="bg-[#090A0A] border border-[#24242B] rounded-3xl p-6 md:p-8 flex flex-col justify-between hover:border-[#7C3AED]/40 transition-all group relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#7C3AED]/5 rounded-full blur-3xl pointer-events-none group-hover:bg-[#7C3AED]/10 transition-all" />

            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-[#111116] border border-[#24242B] text-purple-400 flex items-center justify-center">
                  <Smartphone className="w-6 h-6" />
                </div>
                <span className="text-xs font-mono font-bold text-purple-400 bg-[#7C3AED]/10 border border-[#7C3AED]/20 px-3 py-1 rounded-full">
                  دقيقتين
                </span>
              </div>

              <h2 className="text-xl md:text-2xl font-black text-white mb-2">
                مسار المتدرب (Athlete Tour)
              </h2>
              <p className="text-zinc-400 text-xs md:text-sm leading-relaxed mb-6">
                شرح تجربة اللاعب داخل الجيم: فتح تمرين اليوم، تسجيل الأوزان والجولات، عداد الراحة، والعمل دون اتصال بالإنترنت.
              </p>

              <div className="space-y-2.5 mb-8 text-xs text-zinc-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#7C3AED] shrink-0" />
                  <span>تسجيل التمرين بضغطة واحدة مع شاشة مخصصة للموبايل</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#7C3AED] shrink-0" />
                  <span>تثبيت كـ PWA مع حفظ التمارين أوفلاين لو النت قطع</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#7C3AED] shrink-0" />
                  <span>متابعة كسر الأرقام الشخصية (PRs) وسجل التقدم</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveTourRole("athlete")}
              className="w-full py-3.5 rounded-2xl bg-[#7C3AED] text-white font-black text-xs md:text-sm hover:bg-purple-600 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#7C3AED]/20"
            >
              <Play className="w-4 h-4 fill-current" />
              بدء جولة المتدرب الآن
            </button>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#24242B] pt-12">
          <div className="bg-[#111116] border border-[#24242B] p-5 rounded-2xl">
            <div className="w-9 h-9 rounded-xl bg-[#090A0A] border border-[#24242B] text-[#D4F60B] flex items-center justify-center mb-3">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h3 className="text-white text-sm font-bold mb-1">الذكاء التدريبي</h3>
            <p className="text-zinc-400 text-xs leading-relaxed">
              تكامل نماذج NASM OPT الخمسة وأسلوب FST-7 في بناء ومراجعة الخطط بدقة.
            </p>
          </div>

          <div className="bg-[#111116] border border-[#24242B] p-5 rounded-2xl">
            <div className="w-9 h-9 rounded-xl bg-[#090A0A] border border-[#24242B] text-purple-400 flex items-center justify-center mb-3">
              <WifiOff className="w-5 h-5" />
            </div>
            <h3 className="text-white text-sm font-bold mb-1">تمرين بلا انقطاع</h3>
            <p className="text-zinc-400 text-xs leading-relaxed">
              حفظ أوزان وجولات التمرين محلياً في الـ PWA والمزامنة التلقائية فور عودة الشبكة.
            </p>
          </div>

          <div className="bg-[#111116] border border-[#24242B] p-5 rounded-2xl">
            <div className="w-9 h-9 rounded-xl bg-[#090A0A] border border-[#24242B] text-emerald-400 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-white text-sm font-bold mb-1">عزل تام للعلامة التجارية</h3>
            <p className="text-zinc-400 text-xs leading-relaxed">
              كل مدرب يحتفظ بقاعدة بيانات لاعبيه وشعاره وألوانه بهوية مستقلة ومحمية.
            </p>
          </div>
        </div>
      </main>

      {/* Guided Tour Modal */}
      {activeTourRole && (
        <GuidedTour
          initialRole={activeTourRole}
          isOpen={!!activeTourRole}
          onClose={() => setActiveTourRole(null)}
        />
      )}

      {/* Smart PWA Install Prompt */}
      <PwaInstallPrompt />
    </div>
  );
}
