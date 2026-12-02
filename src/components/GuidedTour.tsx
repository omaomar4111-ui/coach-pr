"use client";

import React, { useState, useEffect } from "react";
import { 
  Dumbbell, 
  Users, 
  Sparkles, 
  Calendar, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Play, 
  Compass, 
  Smartphone, 
  ShieldCheck, 
  Timer, 
  WifiOff, 
  TrendingUp, 
  FileText 
} from "lucide-react";

export type TourRole = "coach" | "athlete";

export interface TourStep {
  id: string;
  title: string;
  role: TourRole;
  durationSeconds: number;
  description: string;
  highlightSection: string;
  actionInstruction: string;
  badge: string;
}

export const COACH_TOUR_STEPS: TourStep[] = [
  {
    id: "coach-welcome",
    title: "مرحباً بك في نظام تشغيل CoachPR للمدربين",
    role: "coach",
    durationSeconds: 20,
    badge: "الرؤية والهدف",
    description: "CoachPR مش مجرد شات أو ملف إكسيل؛ هو نظام تشغيل احترافي للمدرب لإدارة الرياضيين، تصميم الخطط العلمية، ومتابعة تنفيذهم بدقة.",
    highlightSection: "dashboard-overview",
    actionInstruction: "اضغط 'التالي' لاكتشاف كيف توفر ساعات أسبوعياً في إدارة اللاعبين.",
  },
  {
    id: "coach-clients",
    title: "إدارة ودعوة اللاعبين (Clients)",
    role: "coach",
    durationSeconds: 30,
    badge: "اللاعبين",
    description: "أضف لاعبك برقم هاتفه، وحدد باقته (Starter أو Pro). سيصل للاعب رابط مباشر للدخول إلى تطبيقه الخاص تحت هويتك وشعارك التجاري.",
    highlightSection: "clients-table",
    actionInstruction: "تحكّم في سعة المتدربين وحدود الاشتراكات بنظام عزل تام بين كل مدرب وآخر.",
  },
  {
    id: "coach-assessment",
    title: "تقرير تقييم العميل الشامل (Client Assessment)",
    role: "coach",
    durationSeconds: 35,
    badge: "التقييم الأولي",
    description: "اللاعب يملأ بيانات أهدافه، سجله التدريبي، قياساته، وأي إصابات أو قيود حركية. تظهر لك التفاصيل كاملة لاتخاذ قرارات تدريب مبنية على أدلة.",
    highlightSection: "client-assessment",
    actionInstruction: "المعلومات الصحية والإصابات تُفحص تلقائياً لتنبيهك قبل وضع تمارين ذات خطورة.",
  },
  {
    id: "coach-builder",
    title: "بناء وتخصيص البرامج (Program Builder)",
    role: "coach",
    durationSeconds: 45,
    badge: "تصميم التمرين",
    description: "اختر نظام التقسيم (من 3 إلى 7 أيام Split)، وصمم المجموعات بأنواعها المتقدمة (FST-7, NASM OPT, Supersets A1/A2, Drop sets, Rest-Pause). احسب نسب الـ 1RM بضغطة زر.",
    highlightSection: "builder-studio",
    actionInstruction: "احفظ برامجك كـ Templates خاصة بك لإعادة استخدامها وتعديلها لأي لاعب في ثوانٍ.",
  },
  {
    id: "coach-megatron",
    title: "مساعد الذكاء الاصطناعي (Megatron Review)",
    role: "coach",
    durationSeconds: 35,
    badge: "مراجعة الذكاء الاصطناعي",
    description: "ميجاترون يراجع خطتك مقارنة بتقرير العميل: هل الحجم التدريبي يناسب الاستشفاء؟ هل توجد تعارضات مع إصابات اللاعب؟ ويصنف البرنامج: Ready أو Needs Adjustment أو Stop & Review.",
    highlightSection: "megatron-intelligence",
    actionInstruction: "الـ AI لا ينشر أو يعدل أي تمرين تلقائياً؛ القرار النهائي دائماً باعتمادك الصريح.",
  },
  {
    id: "coach-adherence",
    title: "متابعة الالتزام وتنبيهات الخطر (At-Risk Queue)",
    role: "coach",
    durationSeconds: 25,
    badge: "المتابعة الذكية",
    description: "لوحة التحكم ترصد اللاعبين المنقطعين أو من انخفض التزامهم عن 80% لتتدخل فوراً قبل أن تفقد المشترك.",
    highlightSection: "attention-queue",
    actionInstruction: "أنت الآن جاهز لإضافة أول لاعب وتجربة النظام بنفسك!",
  },
];

export const ATHLETE_TOUR_STEPS: TourStep[] = [
  {
    id: "athlete-welcome",
    title: "أهلاً بك في تطبيق التمارين الخاص بك",
    role: "athlete",
    durationSeconds: 20,
    badge: "البداية",
    description: "تم تصميم هذا التطبيق ليكون رفيقك اليومي داخل صالة الجيم: تمارينك، أوزانك، والعدادات في مكان واحد وبأقل عدد من الضغطات.",
    highlightSection: "athlete-today",
    actionInstruction: "اضغط 'التالي' لتتعلم كيف تسجل أول تمرينة بسهولة.",
  },
  {
    id: "athlete-today-workout",
    title: "تمرينة اليوم (Today's Workout)",
    role: "athlete",
    durationSeconds: 30,
    badge: "شاشة التمرين",
    description: "بمجرد فتح التطبيق ستجد عضلات وجدول اليوم جاهزاً كما أعده مدربك: التمارين مرتبة مع فيديوهات الشرح وطريقة الأداء الصحيحة.",
    highlightSection: "today-exercises",
    actionInstruction: "سجل الوزن والعدات لكل جولة بضغطة واحدة.",
  },
  {
    id: "athlete-rest-timer",
    title: "عداد الراحة التلقائي (Rest Timer)",
    role: "athlete",
    durationSeconds: 25,
    badge: "الراحة والاستشفاء",
    description: "بعد إنهاء أي مجموعة، يبدأ عداد الراحة تلقائياً مع تنبيه صوتي لتبقى مركزاً في تمرينك دون تشتت بالهاتف.",
    highlightSection: "rest-timer",
    actionInstruction: "يمكنك تعديل وقت الراحة حسب تعليمات مدربك.",
  },
  {
    id: "athlete-offline",
    title: "العمل بدون إنترنت (Offline Sync)",
    role: "athlete",
    durationSeconds: 25,
    badge: "بدون نت في الجيم",
    description: "لو شبكة الهاتف قطعت داخل صالة الجيم، التطبيق يستمر في حفظ أوزانك ومجموعاتك أوفلاين، وبمجرد عودة الاتصال يتم رفع البيانات لمدربك تلقائياً.",
    highlightSection: "offline-badge",
    actionInstruction: "بيانات تمرينك مضمونة ومحفوظة دائماً على جهازك.",
  },
  {
    id: "athlete-progress",
    title: "سجل التطور والمتابعة الأسبوعية",
    role: "athlete",
    durationSeconds: 20,
    badge: "النتائج والتطور",
    description: "تابع تطور أوزانك وكسر أرقامك الشخصية (PRs) وشارك قياساتك الأسبوعية وصور التطور مع مدربك بكل خصوصية.",
    highlightSection: "progress-tracking",
    actionInstruction: "أنت الآن جاهز لبدء أول تمرين!",
  },
];

interface GuidedTourProps {
  initialRole?: TourRole;
  isOpen: boolean;
  onClose: () => void;
}

export function GuidedTour({ initialRole = "coach", isOpen, onClose }: GuidedTourProps) {
  const [role, setRole] = useState<TourRole>(initialRole);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const steps = role === "coach" ? COACH_TOUR_STEPS : ATHLETE_TOUR_STEPS;
  const currentStep = steps[currentStepIndex] || steps[0];
  const progressPercent = ((currentStepIndex + 1) / steps.length) * 100;

  useEffect(() => {
    // Check saved progress from localStorage
    const saved = localStorage.getItem(`coachpr_tour_${role}_step`);
    if (saved) {
      const idx = parseInt(saved, 10);
      if (!isNaN(idx) && idx < steps.length) {
        setCurrentStepIndex(idx);
      }
    }
  }, [role, steps.length]);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      localStorage.setItem(`coachpr_tour_${role}_step`, nextIdx.toString());
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      localStorage.setItem(`coachpr_tour_${role}_step`, prevIdx.toString());
    }
  };

  const handleComplete = () => {
    localStorage.setItem(`coachpr_tour_${role}_completed`, "true");
    onClose();
  };

  const handleRoleSwitch = (newRole: TourRole) => {
    setRole(newRole);
    setCurrentStepIndex(0);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-sans" dir="rtl">
      <div className="bg-[#090A0A] border border-[#24242B] rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl shadow-black relative animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 left-5 text-zinc-400 hover:text-white p-1.5 rounded-full bg-[#1D1D22] border border-[#24242B] transition-colors"
          aria-label="إغلاق الشرح"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Role Selector Tabs */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => handleRoleSwitch("coach")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              role === "coach"
                ? "bg-[#D4F60B] text-black shadow-md shadow-[#D4F60B]/20"
                : "bg-[#111116] text-zinc-400 border border-[#24242B] hover:text-white"
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            جولة المدرب (3 دقائق)
          </button>
          <button
            onClick={() => handleRoleSwitch("athlete")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              role === "athlete"
                ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/20"
                : "bg-[#111116] text-zinc-400 border border-[#24242B] hover:text-white"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            جولة المتدرب (دقيقتين)
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-[#111116] h-1.5 rounded-full mb-6 overflow-hidden border border-white/5">
          <div
            className={`h-full transition-all duration-300 ${role === "coach" ? "bg-[#D4F60B]" : "bg-[#7C3AED]"}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Step Metadata Badge */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-zinc-400 bg-[#111116] border border-[#24242B] px-2.5 py-1 rounded-full">
              الخطوة {currentStepIndex + 1} من {steps.length}
            </span>
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
              role === "coach" ? "bg-[#D4F60B]/10 text-[#D4F60B] border border-[#D4F60B]/20" : "bg-[#7C3AED]/10 text-purple-300 border border-[#7C3AED]/20"
            }`}>
              {currentStep.badge}
            </span>
          </div>
          <span className="text-zinc-500 text-xs font-mono">
            ~{currentStep.durationSeconds} ثانية
          </span>
        </div>

        {/* Step Title & Content */}
        <h2 className="text-xl md:text-2xl font-black text-white mb-3 tracking-wide">
          {currentStep.title}
        </h2>
        <p className="text-zinc-300 text-sm md:text-base leading-relaxed mb-6">
          {currentStep.description}
        </p>

        {/* Action Box Instruction */}
        <div className="bg-[#111116] border border-[#24242B] rounded-2xl p-4 mb-8 flex items-start gap-3">
          <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${role === "coach" ? "text-[#D4F60B]" : "text-[#7C3AED]"}`} />
          <div className="text-xs text-zinc-300 leading-normal">
            <span className="font-bold text-white block mb-0.5">خطوتك التالية:</span>
            {currentStep.actionInstruction}
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#24242B]">
          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              currentStepIndex === 0
                ? "opacity-30 cursor-not-allowed text-zinc-500"
                : "bg-[#111116] text-white hover:bg-[#1D1D22] border border-[#24242B]"
            }`}
          >
            <ChevronRight className="w-4 h-4" />
            السابق
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleComplete}
              className="px-3.5 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
            >
              تخطي الجولة
            </button>
            <button
              onClick={handleNext}
              className={`px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all active:scale-95 shadow-md ${
                role === "coach"
                  ? "bg-[#D4F60B] text-black hover:bg-[#c3e20a] shadow-[#D4F60B]/20"
                  : "bg-[#7C3AED] text-white hover:bg-purple-600 shadow-[#7C3AED]/20"
              }`}
            >
              {currentStepIndex === steps.length - 1 ? "إتمام وبدء العمل" : "التالي"}
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
