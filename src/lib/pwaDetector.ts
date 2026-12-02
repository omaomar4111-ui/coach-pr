export type DevicePlatform = "ios" | "android" | "desktop" | "unknown";
export type BrowserName = "safari" | "chrome" | "edge" | "firefox" | "samsung" | "unknown";

export interface PwaEnvironment {
  platform: DevicePlatform;
  browser: BrowserName;
  isStandalone: boolean;
  canPromptNatively: boolean;
  installInstructions: {
    title: string;
    steps: string[];
    buttonText: string;
    isNative: boolean;
  };
}

export function detectPwaEnvironment(beforeInstallEvent?: any): PwaEnvironment {
  if (typeof window === "undefined") {
    return {
      platform: "unknown",
      browser: "unknown",
      isStandalone: false,
      canPromptNatively: false,
      installInstructions: {
        title: "تثبيت تطبيق CoachPR",
        steps: [],
        buttonText: "تثبيت",
        isNative: false,
      },
    };
  }

  const ua = window.navigator.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isAndroid = /android/.test(ua);
  const platform: DevicePlatform = isIos ? "ios" : isAndroid ? "android" : "desktop";

  let browser: BrowserName = "unknown";
  if (/samsungbrowser/.test(ua)) browser = "samsung";
  else if (/edg/.test(ua)) browser = "edge";
  else if (/chrome|crios/.test(ua) && !/edg/.test(ua)) browser = "chrome";
  else if (/safari/.test(ua) && !/chrome|crios/.test(ua)) browser = "safari";
  else if (/firefox|fxios/.test(ua)) browser = "firefox";

  // Check whether running in standalone display mode (PWA installed)
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes("android-app://");

  const canPromptNatively = !!beforeInstallEvent;

  let installInstructions = {
    title: "تثبيت تطبيق CoachPR",
    steps: ["اضغط على زر التثبيت في متصفحك."],
    buttonText: "تثبيت التطبيق",
    isNative: canPromptNatively,
  };

  if (platform === "ios") {
    installInstructions = {
      title: "تثبيت CoachPR على الآيفون (PWA)",
      steps: [
        "اضغط على زر المشاركة (Share) أسفل متصفح Safari ⎋",
        "مرر لأسفل واختر 'إضافة إلى الصفحة الرئيسية' (Add to Home Screen) ➕",
        "اضغط على 'إضافة' (Add) أعلى اليمين لفتح التطبيق بشاشة كاملة.",
      ],
      buttonText: "كيفية التثبيت على الآيفون",
      isNative: false,
    };
  } else if (platform === "android") {
    if (canPromptNatively) {
      installInstructions = {
        title: "تثبيت تطبيق CoachPR على الأندرويد",
        steps: ["اضغط على الزر أدناه لتثبيت التطبيق مباشرة على جهازك."],
        buttonText: "تثبيت التطبيق الآن",
        isNative: true,
      };
    } else {
      installInstructions = {
        title: "إضافة CoachPR إلى الشاشة الرئيسية",
        steps: [
          "اضغط على قائمة المتصفح (الثلاث نقاط ⋮) في أعلى أو أسفل الشاشة.",
          "اختر 'تثبيت التطبيق' (Install app) أو 'إضافة إلى الشاشة الرئيسية'.",
          "أكد الإضافة لفتح التطبيق دون شريط المتصفح.",
        ],
        buttonText: "تعليمات التثبيت",
        isNative: false,
      };
    }
  } else {
    // Desktop
    if (canPromptNatively) {
      installInstructions = {
        title: "تثبيت CoachPR على الكمبيوتر",
        steps: ["اضغط لتثبيت CoachPR كنافذة عمل مستقلة وسريعة."],
        buttonText: "تثبيت التطبيق",
        isNative: true,
      };
    } else {
      installInstructions = {
        title: "تثبيت تطبيق الويب المستقل",
        steps: [
          "اضغط على أيقونة التثبيت ⊕ في شريط العنوان أعلى المتصفح.",
          "أو افتح قائمة المتصفح واختر 'حفظ ومشاركة' > 'تثبيت CoachPR'.",
        ],
        buttonText: "شرح التثبيت على اللابتوب",
        isNative: false,
      };
    }
  }

  return {
    platform,
    browser,
    isStandalone,
    canPromptNatively,
    installInstructions,
  };
}
