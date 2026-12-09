"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, Smartphone, Monitor, ChevronRight, HelpCircle, CheckCircle2 } from "lucide-react";
import { detectPwaEnvironment, PwaEnvironment } from "@/lib/pwaDetector";

export function PwaInstallPrompt() {
  const [env, setEnv] = useState<PwaEnvironment | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [show, setShow] = useState(false);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);

  useEffect(() => {
    // Check if dismissed in this session
    const isDismissed = sessionStorage.getItem("coachpr_pwa_dismissed");
    if (isDismissed) return;

    const initialEnv = detectPwaEnvironment();
    setEnv(initialEnv);

    // If already running standalone, do not show prompt
    if (initialEnv.isStandalone) return;

    // Listen for native beforeinstallprompt (Android Chrome / Desktop Chrome)
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setEnv(detectPwaEnvironment(e));
      setShow(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    // On iOS Safari, display the guided banner after a short delay
    const timer = setTimeout(() => {
      if (!initialEnv.isStandalone && !deferredPrompt) {
        setShow(true);
      }
    }, 2500);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      clearTimeout(timer);
    };
  }, [deferredPrompt]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setShow(false);
      }
      setDeferredPrompt(null);
    } else {
      // Show instructional modal for iOS or non-native browsers
      setShowInstructionsModal(true);
    }
  };

  const handleDismiss = () => {
    setShow(false);
    sessionStorage.setItem("coachpr_pwa_dismissed", "true");
  };

  if (!show || !env || env.isStandalone) return null;

  return (
    <>
      {/* Floating Bottom Bar Prompt */}
      <div
        className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50 rounded-2xl bg-[#090A0A]/95 backdrop-blur-xl border border-[#24242B] p-4 shadow-2xl shadow-black/80 font-sans"
        dir="rtl"
      >
        <button
          onClick={handleDismiss}
          className="absolute top-2.5 left-2.5 text-zinc-400 hover:text-white p-1 transition-colors"
          aria-label="إغلاق"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#111116] border border-[#D4F60B]/30 flex items-center justify-center p-1.5 shrink-0 shadow-[0_0_15px_rgba(212,246,11,0.15)]">
            <Image
              src="/brand-pr-logo.png"
              alt="CoachPR"
              width={30}
              height={30}
              className="object-contain filter drop-shadow-[0_0_6px_rgba(255,255,255,0.7)]"
            />
          </div>

          <div className="flex-1 min-w-0 pr-1">
            <div className="flex items-center gap-1.5">
              <span className="text-white text-xs font-black tracking-wide">CoachPR</span>
              <span className="text-[10px] bg-[#1D1D22] text-[#D4F60B] border border-[#D4F60B]/30 px-1.5 py-0.5 rounded-full font-semibold">
                PWA Web App
              </span>
            </div>
            <p className="text-zinc-400 text-[11px] leading-tight mt-0.5 truncate">
              {env.platform === "ios"
                ? "ثبّت التطبيق على شاشة الآيفون ليعمل كـ App كامل"
                : env.platform === "android"
                ? "أضف CoachPR لشاشتك لسهولة الوصول والتمرين بدون نت"
                : "ثبّت منصة CoachPR كنافذة سريعة ومستقلة على لابتوبك"}
            </p>
          </div>

          <button
            onClick={handleInstallClick}
            className="px-3.5 py-2 rounded-xl bg-[#D4F60B] text-black text-xs font-black shrink-0 hover:bg-[#c3e20a] active:scale-95 transition-all shadow-md shadow-[#D4F60B]/20 flex items-center gap-1"
          >
            {env.installInstructions.buttonText}
          </button>
        </div>
      </div>

      {/* Instructional Modal (For iOS Safari or Browsers Without Native Trigger) */}
      {showInstructionsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4" dir="rtl">
          <div className="bg-[#111116] border border-[#24242B] rounded-3xl max-w-sm w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowInstructionsModal(false)}
              className="absolute top-4 left-4 text-zinc-400 hover:text-white p-1 rounded-full bg-[#1D1D22]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#090A0A] border border-[#D4F60B]/40 flex items-center justify-center p-2 text-[#D4F60B]">
                {env.platform === "desktop" ? <Monitor className="w-6 h-6" /> : <Smartphone className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="text-white text-base font-bold">{env.installInstructions.title}</h3>
                <p className="text-zinc-400 text-xs">تطبيق ويب تقدمي خفيف وسريع</p>
              </div>
            </div>

            <div className="space-y-3 mb-6 bg-[#090A0A] border border-[#24242B] p-4 rounded-2xl">
              {env.installInstructions.steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-[#1D1D22] border border-[#24242B] text-[#D4F60B] font-black flex items-center justify-center shrink-0 text-[11px]">
                    {idx + 1}
                  </span>
                  <span className="text-zinc-200 flex-1">{step}</span>
                </div>
              ))}
            </div>

            <div className="bg-[#1D1D22]/60 rounded-xl p-3 border border-white/5 mb-6 text-[11px] text-zinc-400 leading-normal flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4F60B] shrink-0 mt-0.5" />
              <span>
                تثبيت الـ PWA يمنحك تجربة التطبيق الأصلي كاملة مع ميزة تسجيل التمارين حتى مع انقطاع الإنترنت داخل الجيم.
              </span>
            </div>

            <button
              onClick={() => {
                setShowInstructionsModal(false);
                setShow(false);
              }}
              className="w-full py-3 rounded-xl bg-[#D4F60B] text-black text-xs font-bold hover:bg-[#c3e20a] active:scale-95 transition-all text-center"
            >
              فهمت الخطوات، سأقوم بالتثبيت
            </button>
          </div>
        </div>
      )}
    </>
  );
}
