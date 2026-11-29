'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  FileText, 
  UploadCloud, 
  AlertTriangle, 
  CheckCircle2, 
  FileCheck, 
  Dumbbell, 
  Calendar, 
  Activity, 
  Sparkles, 
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  Check,
  Save,
  Clock,
  HeartPulse,
  Utensils,
  History
} from 'lucide-react';
import { toast } from 'sonner';

export default function ClientAssessmentWizardPage() {
  const [step, setStep] = useState<number>(1);
  const totalSteps = 6;
  const [isAutosaving, setIsAutosaving] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Section 1: Profile & Goals
  const [fullName, setFullName] = useState('عمر حسن السيد');
  const [phone, setPhone] = useState('01012345678');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('27');
  const [primaryGoal, setPrimaryGoal] = useState<'hypertrophy' | 'fat_loss' | 'strength' | 'endurance' | 'rehab_posture'>('hypertrophy');
  const [targetTimelineWeeks, setTargetTimelineWeeks] = useState(12);

  // Section 2: Experience & History
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [yearsLifting, setYearsLifting] = useState(3);
  const [currentSquat1RM, setCurrentSquat1RM] = useState('140');
  const [currentBench1RM, setCurrentBench1RM] = useState('110');
  const [currentDeadlift1RM, setCurrentDeadlift1RM] = useState('180');

  // Section 3: Measurements
  const [heightCm, setHeightCm] = useState('181');
  const [weightKg, setWeightKg] = useState('87.2');
  const [targetWeightKg, setTargetWeightKg] = useState('82.0');
  const [waistCm, setWaistCm] = useState('84');

  // Section 4: Injuries & Medical
  const [hasInjuries, setHasInjuries] = useState<'no' | 'yes'>('yes');
  const [injuryLocation, setInjuryLocation] = useState('knee');
  const [injuryDescription, setInjuryDescription] = useState('خشونة خفيفة في صابونة الركبة اليمنى');
  const [medicalClearance, setMedicalClearance] = useState(true);
  const [allergies, setAllergies] = useState('حساسية لاكتوز');

  // Section 5: Lifestyle & Equipment
  const [sleepHours, setSleepHours] = useState(7);
  const [stressLevel, setStressLevel] = useState<'low' | 'moderate' | 'high'>('moderate');
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [sessionDurationMinutes, setSessionDurationMinutes] = useState(75);
  const [facilityType, setFacilityType] = useState<'commercial_gym' | 'home_gym' | 'dumbbells_only'>('commercial_gym');

  // Section 6: Consent & Review
  const [consentGranted, setConsentGranted] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedVersion, setSubmittedVersion] = useState<any | null>(null);

  // Autosave trigger
  const triggerAutosave = async () => {
    setIsAutosaving(true);
    try {
      const payload = {
        clientId: 'client-1',
        coachId: 'coach-1',
        action: 'autosave',
        assessmentData: {
          personal_profile: { fullName, phone, gender, age: Number(age) },
          goals: { primaryGoal, targetTimelineWeeks },
          training_experience: { level, yearsLifting, currentSquat1RM: Number(currentSquat1RM), currentBench1RM: Number(currentBench1RM), currentDeadlift1RM: Number(currentDeadlift1RM) },
          body_measurements: { heightCm: Number(heightCm), weightKg: Number(weightKg), targetWeightKg: Number(targetWeightKg), waistCm: Number(waistCm) },
          injuries_limitations: {
            hasInjuries: hasInjuries === 'yes',
            injuries: hasInjuries === 'yes' ? [{
              area: injuryLocation,
              description: injuryDescription,
              isCurrent: true,
              medicalClearance
            }] : []
          },
          health_info: { allergies: [allergies] },
          lifestyle_recovery: { sleepHoursPerNight: sleepHours, stressLevel, dailyActivityLevel: 'moderately_active' },
          availability: { daysPerWeek, preferredDays: ['sun', 'tue', 'thu', 'fri'] },
          session_duration_minutes: sessionDurationMinutes,
          equipment_access: { facilityType },
          consent_granted: consentGranted
        }
      };

      const res = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setLastSavedTime(new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }));
      }
    } catch (err) {
      console.warn('Autosave notice:', err);
    } finally {
      setIsAutosaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentGranted) {
      toast.error('يجب الموافقة على الإقرار الصحي قبل اعتماد التقييم');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        clientId: 'client-1',
        coachId: 'coach-1',
        action: 'submit',
        assessmentData: {
          personal_profile: { fullName, phone, gender, age: Number(age) },
          goals: { primaryGoal, targetTimelineWeeks },
          training_experience: { level, yearsLifting, currentSquat1RM: Number(currentSquat1RM), currentBench1RM: Number(currentBench1RM), currentDeadlift1RM: Number(currentDeadlift1RM) },
          body_measurements: { heightCm: Number(heightCm), weightKg: Number(weightKg), targetWeightKg: Number(targetWeightKg), waistCm: Number(waistCm) },
          injuries_limitations: {
            hasInjuries: hasInjuries === 'yes',
            injuries: hasInjuries === 'yes' ? [{
              area: injuryLocation,
              description: injuryDescription,
              isCurrent: true,
              medicalClearance
            }] : []
          },
          health_info: { allergies: [allergies] },
          lifestyle_recovery: { sleepHoursPerNight: sleepHours, stressLevel, dailyActivityLevel: 'moderately_active' },
          availability: { daysPerWeek, preferredDays: ['sun', 'tue', 'thu', 'fri'] },
          session_duration_minutes: sessionDurationMinutes,
          equipment_access: { facilityType },
          consent_granted: true
        }
      };

      const res = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data?.success) {
        setSubmittedVersion(data.assessment);
        toast.success('تم تسليم وإرسال التقييم الشامل لمدربك بنجاح!');
      } else {
        toast.error(data?.error || 'حدث خطأ أثناء الإرسال');
      }
    } catch (err) {
      toast.error('تعذر الاتصال بالخادم، تم حفظ المسودة');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedVersion) {
    return (
      <div className="min-h-screen bg-[#07060C] text-[#F5F5F5] py-12 px-4 flex flex-col items-center justify-center" dir="rtl">
        <div className="max-w-xl w-full bg-[#111116] border border-[#24242B] p-8 rounded-2xl text-center space-y-6">
          <div className="w-16 h-16 bg-[#D4F60B]/10 border border-[#D4F60B]/30 rounded-full flex items-center justify-center mx-auto text-[#D4F60B]">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black">تم تسليم تقرير التقييم (الإصدار {submittedVersion.version})</h1>
          <p className="text-[#A1A1AA] text-sm leading-relaxed">
            استلم مدربك تقريرك التقييمي الشامل بنجاح. سيقوم بمراجعة محدداتك وأهدافك وتجهيز خطتك التدريبية المخصصة عبر نظام التشغيل الذكي CoachPR.
          </p>
          <div className="bg-[#1D1D22] p-4 rounded-xl text-right text-xs space-y-2 border border-[#24242B]">
            <div className="flex justify-between items-center text-[#A1A1AA]">
              <span>حالة التقييم:</span>
              <span className="text-[#D4F60B] font-bold">جاهز للمراجعة (Submitted)</span>
            </div>
            <div className="flex justify-between items-center text-[#A1A1AA]">
              <span>إقرار الأمان والصحة:</span>
              <span className="text-emerald-400 font-bold">معتمد وموثق</span>
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-2">
            <Link 
              href="/app"
              className="w-full py-3.5 bg-[#D4F60B] text-black font-black rounded-xl hover:bg-[#c3e308] transition text-center"
            >
              الذهاب إلى تطبيق التمارين
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07060C] text-[#F5F5F5] pb-24" dir="rtl">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#090A0A]/90 backdrop-blur-md border-b border-[#24242B] px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/app" className="p-2 hover:bg-[#1D1D22] rounded-lg text-[#A1A1AA] transition">
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#D4F60B]" />
              التقييم الشامل للرياضي
            </h1>
            <p className="text-[11px] text-[#A1A1AA]">الإصدار التدريبي v1.0 • حفظ سحابي مشفر</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {isAutosaving ? (
            <span className="flex items-center gap-1 text-[#A1A1AA] text-[11px]">
              <Save className="w-3.5 h-3.5 animate-spin text-[#D4F60B]" />
              جارِ الحفظ...
            </span>
          ) : lastSavedTime ? (
            <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
              <Check className="w-3.5 h-3.5" />
              حُفظ {lastSavedTime}
            </span>
          ) : null}
        </div>
      </header>

      {/* Progress Stepper */}
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-2">
        <div className="flex items-center justify-between text-xs text-[#A1A1AA] mb-2 font-medium">
          <span>الخطوة {step} من {totalSteps}</span>
          <span>{Math.round((step / totalSteps) * 100)}% مكتمل</span>
        </div>
        <div className="h-1.5 w-full bg-[#1D1D22] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#D4F60B] transition-all duration-300 rounded-full"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Wizard Card */}
      <main className="max-w-2xl mx-auto px-4 pt-4">
        <div className="bg-[#111116] border border-[#24242B] rounded-2xl p-5 sm:p-7 shadow-2xl">
          
          {/* STEP 1: Profile & Goals */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-[#24242B] pb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#D4F60B]" />
                  البيانات الشخصية والهدف التدريبي
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">الأساس العلمي لتحديد السعرات والحجم التدريبي المطلوب.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">الاسم ثلاثي</label>
                  <input 
                    type="text" 
                    value={fullName} 
                    onChange={e => setFullName(e.target.value)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">رقم الهاتف (واتساب)</label>
                  <input 
                    type="text" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">النوع</label>
                  <select 
                    value={gender} 
                    onChange={e => setGender(e.target.value as any)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  >
                    <option value="male">ذكر</option>
                    <option value="female">أنثى</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">العمر</label>
                  <input 
                    type="number" 
                    value={age} 
                    onChange={e => setAge(e.target.value)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">الهدف الأساسي للمرحلة الحالية</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'hypertrophy', label: 'تضخيم وبناء عضلي', desc: 'زيادة الكتلة الصافية' },
                    { id: 'fat_loss', label: 'تنشيف وخسارة دهون', desc: 'نقص نسبة الدهون وإبراز التفاصيل' },
                    { id: 'strength', label: 'زيادة القوة البدنية', desc: 'رفع أرقام السكوات والرفعات' },
                    { id: 'rehab_posture', label: 'تأهيل وتصحيح قوام', desc: 'توازن عضلي وعلاج انحناءات' }
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPrimaryGoal(item.id as any)}
                      className={`p-3 rounded-xl border text-right transition ${
                        primaryGoal === item.id 
                          ? 'border-[#D4F60B] bg-[#D4F60B]/10 text-white' 
                          : 'border-[#24242B] bg-[#1D1D22]/60 text-[#A1A1AA] hover:border-zinc-700'
                      }`}
                    >
                      <div className="font-bold text-xs">{item.label}</div>
                      <div className="text-[10px] opacity-75 mt-0.5">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Experience & Numbers */}
          {step === 2 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-[#24242B] pb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Dumbbell className="w-5 h-5 text-[#D4F60B]" />
                  الخبرة وسجل الأوزان الحالي
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">يحدد سرعة التقدم والحمل التدريبي الأسبوعي المناسب.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">المستوى الرياضي</label>
                  <select 
                    value={level} 
                    onChange={e => setLevel(e.target.value as any)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  >
                    <option value="beginner">مبتدئ (أقل من سنة)</option>
                    <option value="intermediate">متوسط (1 - 3 سنوات)</option>
                    <option value="advanced">متقدم (أكثر من 3 سنوات)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">سنوات التدريب الفعلي</label>
                  <input 
                    type="number" 
                    value={yearsLifting} 
                    onChange={e => setYearsLifting(Number(e.target.value))} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  />
                </div>
              </div>

              <div className="bg-[#1D1D22]/60 p-4 rounded-xl border border-[#24242B]">
                <label className="text-xs font-bold text-white block mb-2">أعلى أوزان مسجلة تقريبياً (1RM بالكيلوغرام)</label>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <span className="text-[11px] text-[#A1A1AA] block mb-1">Squat</span>
                    <input 
                      type="number" 
                      value={currentSquat1RM} 
                      onChange={e => setCurrentSquat1RM(e.target.value)} 
                      placeholder="120"
                      className="w-full bg-[#111116] border border-[#24242B] rounded-lg px-2.5 py-2 text-sm text-center focus:border-[#D4F60B] outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-[#A1A1AA] block mb-1">Bench Press</span>
                    <input 
                      type="number" 
                      value={currentBench1RM} 
                      onChange={e => setCurrentBench1RM(e.target.value)} 
                      placeholder="90"
                      className="w-full bg-[#111116] border border-[#24242B] rounded-lg px-2.5 py-2 text-sm text-center focus:border-[#D4F60B] outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-[#A1A1AA] block mb-1">Deadlift</span>
                    <input 
                      type="number" 
                      value={currentDeadlift1RM} 
                      onChange={e => setCurrentDeadlift1RM(e.target.value)} 
                      placeholder="150"
                      className="w-full bg-[#111116] border border-[#24242B] rounded-lg px-2.5 py-2 text-sm text-center focus:border-[#D4F60B] outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Body Measurements */}
          {step === 3 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-[#24242B] pb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#D4F60B]" />
                  القياسات البدنية
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">تساعد في احتساب مؤشر كتلة الجسم ونسب التقدم شهرياً.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">الطول (سم)</label>
                  <input 
                    type="number" 
                    value={heightCm} 
                    onChange={e => setHeightCm(e.target.value)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">الوزن الحالي (كجم)</label>
                  <input 
                    type="number" 
                    value={weightKg} 
                    onChange={e => setWeightKg(e.target.value)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">الوزن المستهدف (كجم)</label>
                  <input 
                    type="number" 
                    value={targetWeightKg} 
                    onChange={e => setTargetWeightKg(e.target.value)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">محيط الخصر (سم)</label>
                  <input 
                    type="number" 
                    value={waistCm} 
                    onChange={e => setWaistCm(e.target.value)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Injuries & Medical (Crucial Safety Gate) */}
          {step === 4 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-[#24242B] pb-4">
                <h2 className="text-lg font-bold flex items-center gap-2 text-amber-400">
                  <ShieldAlert className="w-5 h-5 text-amber-400" />
                  الإصابات والمحددات الحركية (الأمان أولاً)
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  نظام Megatron AI يفحص هذه البيانات تلقائياً لمنع أي تمرين يتعارض مع سلامتك.
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#A1A1AA] block mb-2">هل لديك أي إصابات حالية أو سابقة؟</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setHasInjuries('no')}
                    className={`py-3 rounded-xl border font-bold text-xs transition ${
                      hasInjuries === 'no' 
                        ? 'border-emerald-500 bg-emerald-500/10 text-white' 
                        : 'border-[#24242B] bg-[#1D1D22]/60 text-[#A1A1AA]'
                    }`}
                  >
                    لا توجد أي إصابات والحمد لله
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasInjuries('yes')}
                    className={`py-3 rounded-xl border font-bold text-xs transition ${
                      hasInjuries === 'yes' 
                        ? 'border-amber-500 bg-amber-500/10 text-amber-300' 
                        : 'border-[#24242B] bg-[#1D1D22]/60 text-[#A1A1AA]'
                    }`}
                  >
                    نعم، لدي إصابة أو قيد حركي
                  </button>
                </div>
              </div>

              {hasInjuries === 'yes' && (
                <div className="space-y-4 bg-amber-500/5 border border-amber-500/20 p-4 rounded-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">مكان الإصابة</label>
                      <select 
                        value={injuryLocation} 
                        onChange={e => setInjuryLocation(e.target.value)} 
                        className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3 py-2 text-xs focus:border-amber-400 outline-none"
                      >
                        <option value="knee">الركبة (Knee)</option>
                        <option value="lower_back">أسفل الظهر / القطنية (Lower Back)</option>
                        <option value="shoulder">الكتف / الـ Rotator Cuff</option>
                        <option value="neck">الرقبة</option>
                        <option value="elbow">الكوع</option>
                        <option value="wrist">المعصم</option>
                        <option value="other">أخرى</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">إقرار تصريح طبي بالتدريب</label>
                      <div className="flex items-center gap-2 mt-2">
                        <input 
                          type="checkbox" 
                          id="clearanceCheck"
                          checked={medicalClearance} 
                          onChange={e => setMedicalClearance(e.target.checked)}
                          className="w-4 h-4 accent-[#D4F60B]"
                        />
                        <label htmlFor="clearanceCheck" className="text-xs text-[#A1A1AA]">
                          سمح لي الطبيب بممارسة تمارين المقاومة
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">وصف الإصابة والحركات المؤلمة</label>
                    <textarea 
                      rows={2}
                      value={injuryDescription}
                      onChange={e => setInjuryDescription(e.target.value)}
                      placeholder="مثلاً: ألم خفيف عند ثني الركبة بعد زاوية 90 درجة مع أوزان ثقيلة..."
                      className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl p-3 text-xs focus:border-amber-400 outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">حساسية طعام أو ملاحظات صحية عامة</label>
                <input 
                  type="text" 
                  value={allergies} 
                  onChange={e => setAllergies(e.target.value)} 
                  placeholder="مثال: حساسية لاكتوز، ربو، إلخ..."
                  className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 5: Lifestyle & Equipment */}
          {step === 5 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-[#24242B] pb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#D4F60B]" />
                  نمط الحياة والأجهزة المتاحة
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">لتحديد جدول التمرين (Split) ونوعية التمارين المناسبة لمكان تدريبك.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">أيام التدريب أسبوعياً</label>
                  <select 
                    value={daysPerWeek} 
                    onChange={e => setDaysPerWeek(Number(e.target.value))} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  >
                    <option value={3}>3 أيام (Full Body أو Push/Pull/Legs)</option>
                    <option value={4}>4 أيام (Upper / Lower)</option>
                    <option value={5}>5 أيام (Bodybuilding Split)</option>
                    <option value={6}>6 أيام (PPL 2x)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">مدة الحصة المفضلة</label>
                  <select 
                    value={sessionDurationMinutes} 
                    onChange={e => setSessionDurationMinutes(Number(e.target.value))} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  >
                    <option value={45}>45 دقيقة (سريع ومكثف)</option>
                    <option value={60}>60 دقيقة (قياسي)</option>
                    <option value={75}>75 دقيقة (تضخيم شامل)</option>
                    <option value={90}>90 دقيقة (متقدم مع إحماء)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">ساعات النوم ليلاً</label>
                  <input 
                    type="number" 
                    value={sleepHours} 
                    onChange={e => setSleepHours(Number(e.target.value))} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">مستوى ضغط العمل/الحياة</label>
                  <select 
                    value={stressLevel} 
                    onChange={e => setStressLevel(e.target.value as any)} 
                    className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl px-3.5 py-2.5 text-sm focus:border-[#D4F60B] outline-none"
                  >
                    <option value="low">منخفض (راحة واستقرار)</option>
                    <option value="moderate">متوسط</option>
                    <option value="high">عالي (ضغط وإجهاد ذهني مستمر)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">مكان ونوعية الأجهزة المتاحة</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'commercial_gym', label: 'جيم تجاري متكامل', desc: 'أجهزة وكوابل وأوزان حرة' },
                    { id: 'home_gym', label: 'جيم منزلي / راك وبار', desc: 'بار ودنابل وبنش' },
                    { id: 'dumbbells_only', label: 'دنابل فقط', desc: 'تدريب منزلي خفيف' }
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFacilityType(item.id as any)}
                      className={`p-3 rounded-xl border text-right transition ${
                        facilityType === item.id 
                          ? 'border-[#D4F60B] bg-[#D4F60B]/10 text-white' 
                          : 'border-[#24242B] bg-[#1D1D22]/60 text-[#A1A1AA]'
                      }`}
                    >
                      <div className="font-bold text-xs">{item.label}</div>
                      <div className="text-[10px] opacity-70 mt-0.5">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Review & Consent */}
          {step === 6 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-[#24242B] pb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#D4F60B]" />
                  مراجعة التقرير وإقرار الموافقة القانونية
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">تأكد من دقة المعلومات لحماية سلامتك البدنية.</p>
              </div>

              {/* Summary overview */}
              <div className="bg-[#1D1D22]/70 rounded-xl p-4 border border-[#24242B] space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-[#24242B]/60">
                  <span className="text-[#A1A1AA]">الاسم والهدف:</span>
                  <span className="font-bold">{fullName} • {primaryGoal}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#24242B]/60">
                  <span className="text-[#A1A1AA]">القياسات:</span>
                  <span>{heightCm} سم • {weightKg} كجم (المستهدف: {targetWeightKg} كجم)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#24242B]/60">
                  <span className="text-[#A1A1AA]">الإصابات المسجلة:</span>
                  <span className={hasInjuries === 'yes' ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                    {hasInjuries === 'yes' ? `${injuryLocation} — ${injuryDescription}` : 'لا توجد إصابات'}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#A1A1AA]">الجدول والأجهزة:</span>
                  <span>{daysPerWeek} أيام أسبوعياً • {facilityType}</span>
                </div>
              </div>

              {/* Mandatory Consent Box */}
              <div className="p-4 rounded-xl border border-[#D4F60B]/30 bg-[#D4F60B]/5 space-y-3">
                <div className="flex items-start gap-3">
                  <input 
                    type="checkbox" 
                    id="finalConsent"
                    checked={consentGranted}
                    onChange={e => setConsentGranted(e.target.checked)}
                    className="w-5 h-5 mt-0.5 accent-[#D4F60B]"
                  />
                  <label htmlFor="finalConsent" className="text-xs leading-relaxed text-[#F5F5F5] select-none cursor-pointer">
                    <span className="font-bold text-[#D4F60B] block mb-0.5">إقرار الموافقة والمسؤولية الصحية (Consent v1.0)</span>
                    أقر بأن جميع البيانات والقياسات والإصابات المذكورة أعلاه صحيحة وعلى مسؤوليتي الشخصية، وأنني قادر صحياً على ممارسة النشاط الرياضي ومصرح لي طبياً. أوافق على مشاركة هذه البيانات مع مدربي لغرض تصميم البرنامج ومتابعتي.
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-[#24242B] mt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setStep(s => s - 1);
                  triggerAutosave();
                }}
                className="px-4 py-2.5 rounded-xl border border-[#24242B] bg-[#1D1D22] text-[#F5F5F5] font-bold text-xs flex items-center gap-1.5 hover:bg-[#24242B] transition"
              >
                <ArrowRight className="w-4 h-4" />
                السابق
              </button>
            ) : <div />}

            {step < totalSteps ? (
              <button
                type="button"
                onClick={() => {
                  setStep(s => s + 1);
                  triggerAutosave();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#D4F60B] text-black font-bold text-xs flex items-center gap-1.5 hover:bg-[#c3e308] transition shadow-lg shadow-[#D4F60B]/10"
              >
                التالي
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="px-6 py-2.5 rounded-xl bg-[#D4F60B] text-black font-black text-xs flex items-center gap-2 hover:bg-[#c3e308] transition disabled:opacity-50 shadow-lg shadow-[#D4F60B]/10"
              >
                {isSubmitting ? (
                  <>
                    <Save className="w-4 h-4 animate-spin" />
                    جارِ الاعتماد...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    اعتماد وإرسال التقييم
                  </>
                )}
              </button>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
