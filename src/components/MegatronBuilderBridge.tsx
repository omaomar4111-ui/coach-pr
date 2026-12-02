'use client';

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { MegatronReviewModal } from '@/components/MegatronReviewModal';
import {
  createProgramDraft,
  assignProgramToAthlete,
  approveProgramByCoach,
} from '@/lib/programBuilderEngine';

interface MegatronBuilderBridgeProps {
  selectedAthleteId?: string;
  coachId?: string;
}

export function MegatronBuilderBridge({ selectedAthleteId, coachId }: MegatronBuilderBridgeProps) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewData, setReviewData] = useState<any | null>(null);
  const [loadingReview, setLoadingReview] = useState(false);
  const [splitDays, setSplitDays] = useState<3 | 4 | 5 | 6 | 7>(4);

  const handleRequestReview = async () => {
    if (!selectedAthleteId) {
      toast.error('يرجى اختيار الرياضي أولاً قبل طلب مراجعة Megatron');
      return;
    }
    setLoadingReview(true);
    try {
      const draft = createProgramDraft(coachId || 'authenticated-coach', `برنامج ${splitDays} أيام`, splitDays);
      const assigned = assignProgramToAthlete(draft, selectedAthleteId);
      const res = await fetch('/api/ai/program-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          program: assigned,
          assessment: { goal: 'hypertrophy', level: 'intermediate', availableDays: splitDays },
          athleteId: selectedAthleteId,
        }),
      });
      const data = await res.json();
      if (data?.review) {
        setReviewData(data.review);
        setReviewOpen(true);
      } else {
        toast.error(data?.error || 'تعذر إجراء مراجعة Megatron');
      }
    } catch {
      toast.error('حدث خطأ أثناء الاتصال بخدمة المراجعة');
    } finally {
      setLoadingReview(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedAthleteId) return;
    const draft = createProgramDraft(coachId || 'authenticated-coach', `برنامج ${splitDays} أيام`, splitDays);
    const approved = approveProgramByCoach(assignProgramToAthlete(draft, selectedAthleteId));
    try {
      await fetch('/api/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: selectedAthleteId,
          name: approved.name,
          status: approved.status,
          version: approved.version,
          days: approved.days,
        }),
      });
    } catch {
      // Non-blocking if /api/plans is offline
    }
    toast.success(`تم اعتماد ونشر البرنامج (${approved.status}) بنجاح!`);
    setReviewOpen(false);
  };

  return (
    <>
      <div className="fixed bottom-5 left-5 z-40 flex items-center gap-2 bg-[#111116] border border-[#24242B] p-2.5 rounded-2xl shadow-2xl" dir="rtl">
        <select
          value={splitDays}
          onChange={e => setSplitDays(Number(e.target.value) as 3 | 4 | 5 | 6 | 7)}
          className="bg-[#1D1D22] border border-[#24242B] text-xs text-white rounded-xl px-2.5 py-2 outline-none"
        >
          {[3, 4, 5, 6, 7].map(d => (
            <option key={d} value={d}>{d} أيام</option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleRequestReview}
          disabled={loadingReview}
          className="px-4 py-2 rounded-xl bg-[#D4F60B] text-black font-black text-xs flex items-center gap-1.5 hover:bg-[#c3e308] disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loadingReview ? 'جارِ الفحص...' : 'مراجعة Megatron AI'}
        </button>
      </div>

      <MegatronReviewModal
        isOpen={reviewOpen}
        onClose={() => setReviewOpen(false)}
        review={reviewData}
        onApprove={handleApprove}
        onReject={() => {
          toast.info('تم إرجاع البرنامج كمسودة للتعديل اليدوي');
          setReviewOpen(false);
        }}
      />
    </>
  );
}
