'use client';

import React, { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { 
  FileText, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Calendar, 
  Activity, 
  Dumbbell, 
  Clock, 
  Send, 
  RotateCcw,
  Check,
  UserCheck
} from 'lucide-react';
import { toast } from 'sonner';

function CoachClientAssessmentWorkspaceInner() {
  const searchParams = useSearchParams();
  const clientId = searchParams?.get('clientId') || 'client-1';

  const [assessment, setAssessment] = useState<any | null>(null);
  const [megatronSummary, setMegatronSummary] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [coachNotes, setCoachNotes] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);

  useEffect(() => {
    fetch(`/api/assessment?clientId=${clientId}`)
      .then(res => res.json())
      .then(data => {
        if (data?.latest) {
          setAssessment(data.latest);
          setCoachNotes(data.latest.coach_notes || '');
        }
        if (data?.megatronSummary) {
          setMegatronSummary(data.megatronSummary);
        }
      })
      .catch(err => {
        console.warn('Failed to load assessment:', err);
      })
      .finally(() => setLoading(false));
  }, [clientId]);

  const handleReviewAction = async (status: 'approved' | 'changes_requested') => {
    setIsReviewing(true);
    try {
      const res = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          action: 'coach_review',
          reviewStatus: status,
          coachNotes
        })
      });
      const data = await res.json();
      if (data?.success) {
        toast.success(status === 'approved' ? 'تم اعتماد التقييم بنجاح' : 'تم إرسال طلب تعديل للرياضي');
        setAssessment((prev: any) => ({
          ...prev,
          review_status: status,
          coach_notes: coachNotes,
          status: 'reviewed'
        }));
      }
    } catch (err) {
      toast.error('حدث خطأ أثناء حفظ مراجعة الكوتش');
    } finally {
      setIsReviewing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07060C] text-[#F5F5F5] flex items-center justify-center" dir="rtl">
        <div className="flex items-center gap-2 text-sm text-[#A1A1AA]">
          <Clock className="w-4 h-4 animate-spin text-[#D4F60B]" />
          جارِ استرجاع تقرير تقييم العميل...
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-[#07060C] text-[#F5F5F5] p-8" dir="rtl">
        <div className="max-w-xl mx-auto bg-[#111116] border border-[#24242B] p-6 rounded-2xl text-center">
          <p className="text-sm text-[#A1A1AA]">لم يتم العثور على تقرير تقييم لهذا الرياضي بعد.</p>
        </div>
      </div>
    );
  }

  const flags = assessment.review_flags || [];

  return (
    <div className="min-h-screen bg-[#07060C] text-[#F5F5F5] pb-24" dir="rtl">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#090A0A]/90 backdrop-blur-md border-b border-[#24242B] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/dashboard/clients`} className="p-2 hover:bg-[#1D1D22] rounded-lg text-[#A1A1AA] transition">
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base sm:text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#D4F60B]" />
                مراجعة التقييم: {assessment.personal_profile?.fullName}
              </h1>
              <span className="bg-[#1D1D22] border border-[#24242B] text-xs px-2.5 py-0.5 rounded-full text-[#A1A1AA]">
                الإصدار v{assessment.version}
              </span>
            </div>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              تاريخ التسليم: {new Date(assessment.created_at).toLocaleDateString('ar-EG')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={`px-3 py-1 rounded-full text-xs font-bold border ${
            assessment.review_status === 'approved' 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : assessment.review_status === 'changes_requested'
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-[#D4F60B]/10 border-[#D4F60B]/30 text-[#D4F60B]'
          }`}>
            {assessment.review_status === 'approved' ? 'معتمد من الكوتش' : assessment.review_status === 'changes_requested' ? 'مطلوب تعديلات' : 'قيد المراجعة'}
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Assessment Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Megatron Pre-Flight Review Badge */}
          {megatronSummary && (
            <div className={`p-4 rounded-2xl border flex items-start gap-4 ${
              megatronSummary.reviewCategory === 'STOP_AND_REVIEW'
                ? 'bg-red-500/10 border-red-500/30'
                : megatronSummary.reviewCategory === 'NEEDS_ADJUSTMENT'
                  ? 'bg-amber-500/10 border-amber-500/30'
                  : 'bg-emerald-500/10 border-emerald-500/30'
            }`}>
              <Sparkles className={`w-6 h-6 shrink-0 mt-0.5 ${
                megatronSummary.reviewCategory === 'STOP_AND_REVIEW' ? 'text-red-400' : megatronSummary.reviewCategory === 'NEEDS_ADJUSTMENT' ? 'text-amber-400' : 'text-emerald-400'
              }`} />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">تحليل سلامة التدريب الأولي (Megatron Intelligence)</span>
                  <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded bg-black/40">
                    {megatronSummary.reviewCategory}
                  </span>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  {megatronSummary.reviewCategory === 'STOP_AND_REVIEW' 
                    ? '⚠️ رصد النظام قيوداً أو إصابات تتطلب تدخلاً طبياً وتعديلاً إلزامياً للتمارين الحرة قبل اعتماد الخطة.'
                    : megatronSummary.reviewCategory === 'NEEDS_ADJUSTMENT'
                      ? '⚡ يوجد تنبيهات متعلقة بالحمل التدريبي والاستشفاء يُفضل مراجعتها من الكوتش.'
                      : '✅ التقييم مستوفٍ لجميع اشتراطات الأمان والاستشفاء وجاهز لتصميم البرنامج مباشرة.'}
                </p>
              </div>
            </div>
          )}

          {/* Safety & Limitations Card */}
          <div className="bg-[#111116] border border-[#24242B] rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-sm flex items-center gap-2 text-amber-400">
              <ShieldAlert className="w-4 h-4" />
              الإصابات والمحددات الحركية المصرح بها
            </h2>

            {assessment.injuries_limitations?.hasInjuries ? (
              <div className="space-y-3">
                {assessment.injuries_limitations.injuries?.map((inj: any, idx: number) => (
                  <div key={idx} className="bg-[#1D1D22] border border-[#24242B] p-3.5 rounded-xl space-y-1.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white">منطقة الإصابة: {inj.area}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        inj.medicalClearance ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {inj.medicalClearance ? 'مصرح به طبياً' : 'غير مصرح به طبياً'}
                      </span>
                    </div>
                    <p className="text-[#A1A1AA]">{inj.description}</p>
                    {inj.avoidMovements && inj.avoidMovements.length > 0 && (
                      <div className="text-[11px] text-red-400/90 font-medium pt-1">
                        حركات لتفاديها: {inj.avoidMovements.join('، ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-emerald-400 flex items-center gap-1.5 py-1">
                <CheckCircle2 className="w-4 h-4" />
                لم يتم تسجيل أي إصابات أو موانع حركية.
              </div>
            )}
          </div>

          {/* Physical Metrics & Goals */}
          <div className="bg-[#111116] border border-[#24242B] rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#D4F60B]" />
              القياسات البدنية والأهداف
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-[#1D1D22] p-3 rounded-xl border border-[#24242B]">
                <span className="text-[#A1A1AA] block text-[11px]">الطول</span>
                <span className="font-bold text-sm text-white">{assessment.body_measurements?.heightCm} سم</span>
              </div>
              <div className="bg-[#1D1D22] p-3 rounded-xl border border-[#24242B]">
                <span className="text-[#A1A1AA] block text-[11px]">الوزن الحالي</span>
                <span className="font-bold text-sm text-white">{assessment.body_measurements?.weightKg} كجم</span>
              </div>
              <div className="bg-[#1D1D22] p-3 rounded-xl border border-[#24242B]">
                <span className="text-[#A1A1AA] block text-[11px]">الوزن المستهدف</span>
                <span className="font-bold text-sm text-[#D4F60B]">{assessment.body_measurements?.targetWeightKg || '—'} كجم</span>
              </div>
              <div className="bg-[#1D1D22] p-3 rounded-xl border border-[#24242B]">
                <span className="text-[#A1A1AA] block text-[11px]">مؤشر كتلة الجسم BMI</span>
                <span className="font-bold text-sm text-white">{megatronSummary?.calculatedMetrics?.bmi || '—'}</span>
              </div>
            </div>

            <div className="bg-[#1D1D22]/60 p-3.5 rounded-xl border border-[#24242B] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">الهدف الأساسي:</span>
                <span className="font-bold text-white">{assessment.goals?.primaryGoal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">مدة المرحلة المخططة:</span>
                <span className="font-bold text-white">{assessment.goals?.targetTimelineWeeks || 12} أسبوعاً</span>
              </div>
            </div>
          </div>

          {/* Lifting Numbers & History */}
          <div className="bg-[#111116] border border-[#24242B] rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-sm flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-[#D4F60B]" />
              الخبرة وأرقام القوة المسجلة (1RM)
            </h2>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="bg-[#1D1D22] p-3 rounded-xl border border-[#24242B]">
                <span className="text-[#A1A1AA] block text-[10px]">Squat</span>
                <span className="font-black text-sm text-white mt-1 block">
                  {assessment.training_experience?.currentSquat1RM ? `${assessment.training_experience.currentSquat1RM} kg` : '—'}
                </span>
              </div>
              <div className="bg-[#1D1D22] p-3 rounded-xl border border-[#24242B]">
                <span className="text-[#A1A1AA] block text-[10px]">Bench Press</span>
                <span className="font-black text-sm text-white mt-1 block">
                  {assessment.training_experience?.currentBench1RM ? `${assessment.training_experience.currentBench1RM} kg` : '—'}
                </span>
              </div>
              <div className="bg-[#1D1D22] p-3 rounded-xl border border-[#24242B]">
                <span className="text-[#A1A1AA] block text-[10px]">Deadlift</span>
                <span className="font-black text-sm text-white mt-1 block">
                  {assessment.training_experience?.currentDeadlift1RM ? `${assessment.training_experience.currentDeadlift1RM} kg` : '—'}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Col: Coach Review Actions */}
        <div className="space-y-6">
          
          <div className="bg-[#111116] border border-[#24242B] rounded-2xl p-5 space-y-4 sticky top-24">
            <h2 className="font-bold text-sm flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#D4F60B]" />
              إجراءات اعتماد الكوتش
            </h2>

            <div>
              <label className="text-xs font-semibold text-[#A1A1AA] block mb-1.5">ملاحظات الكوتش والتوجيهات</label>
              <textarea 
                rows={4}
                value={coachNotes}
                onChange={e => setCoachNotes(e.target.value)}
                placeholder="أضف ملاحظاتك للرياضي أو تعديلات التمارين المطلوبة قبل البدء..."
                className="w-full bg-[#1D1D22] border border-[#24242B] rounded-xl p-3 text-xs focus:border-[#D4F60B] outline-none text-[#F5F5F5]"
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                disabled={isReviewing}
                onClick={() => handleReviewAction('approved')}
                className="w-full py-3 bg-[#D4F60B] text-black font-black rounded-xl hover:bg-[#c3e308] transition text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#D4F60B]/10 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                اعتماد التقييم وبدء بناء البرنامج
              </button>

              <button
                type="button"
                disabled={isReviewing}
                onClick={() => handleReviewAction('changes_requested')}
                className="w-full py-2.5 bg-[#1D1D22] border border-[#24242B] text-amber-400 font-bold rounded-xl hover:bg-[#24242B] transition text-xs flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                طلب تعديل بيانات أو صور
              </button>

              <Link
                href={`/dashboard/builder?clientId=${clientId}`}
                className="w-full py-2.5 bg-[#1D1D22] text-[#F5F5F5] font-bold rounded-xl hover:bg-[#24242B] transition text-xs flex items-center justify-center gap-2 border border-[#24242B] text-center"
              >
                <Dumbbell className="w-4 h-4 text-[#D4F60B]" />
                الانتقال إلى استوديو تصميم البرنامج
              </Link>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}

export default function CoachClientAssessmentWorkspace() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#07060C] text-[#F5F5F5] flex items-center justify-center">جارِ التحميل...</div>}>
      <CoachClientAssessmentWorkspaceInner />
    </Suspense>
  );
}
