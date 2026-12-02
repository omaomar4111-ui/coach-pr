'use client';

import React from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, ShieldAlert, X, Check, RotateCcw } from 'lucide-react';

interface MegatronReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  review: any | null;
  onApprove: () => void;
  onReject: () => void;
}

export function MegatronReviewModal({
  isOpen,
  onClose,
  review,
  onApprove,
  onReject,
}: MegatronReviewModalProps) {
  if (!isOpen || !review) return null;

  const statusColor =
    review.status === 'READY'
      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
      : review.status === 'NEEDS_ADJUSTMENT'
        ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
        : 'text-red-400 bg-red-500/10 border-red-500/30';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
      <div className="bg-[#111116] border border-[#24242B] rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#24242B] pb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#D4F60B]" />
            <h2 className="font-bold text-base text-[#F5F5F5]">مراجعة Megatron AI العلمية</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#1D1D22] text-[#A1A1AA]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className={`p-4 rounded-xl border flex items-start gap-3 ${statusColor}`}>
          {review.status === 'READY' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : review.status === 'NEEDS_ADJUSTMENT' ? (
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="font-black text-sm">{review.status}</div>
            <p className="text-xs opacity-90 mt-1">{review.summary}</p>
          </div>
        </div>

        {review.issues_found?.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#A1A1AA]">الملاحظات والتوصيات ({review.issues_found.length})</h3>
            {review.issues_found.map((issue: any, idx: number) => (
              <div key={idx} className="bg-[#1D1D22] border border-[#24242B] p-3.5 rounded-xl text-xs space-y-1">
                <div className="font-bold text-[#F5F5F5]">{issue.ruleId} — {issue.severity}</div>
                <p className="text-[#A1A1AA]">{issue.explanation}</p>
                <p className="text-[#D4F60B] font-medium">التوصية: {issue.recommendation}</p>
                <p className="text-[10px] text-zinc-500">المصدر: {issue.sourceReference}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#24242B]">
          <button
            type="button"
            onClick={onReject}
            className="px-4 py-2.5 rounded-xl bg-[#1D1D22] border border-[#24242B] text-amber-400 text-xs font-bold flex items-center gap-1.5 hover:bg-[#24242B]"
          >
            <RotateCcw className="w-4 h-4" />
            تعديل المسودة يدوياً
          </button>
          <button
            type="button"
            onClick={onApprove}
            className="px-5 py-2.5 rounded-xl bg-[#D4F60B] text-black text-xs font-black flex items-center gap-1.5 hover:bg-[#c3e308]"
          >
            <Check className="w-4 h-4" />
            اعتماد ونشر البرنامج للاعب
          </button>
        </div>
      </div>
    </div>
  );
}
