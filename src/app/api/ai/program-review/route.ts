import { NextResponse } from 'next/server';
import { buildMegatronScienceContract } from '@/lib/trainingScienceEngine';
import { calculateWeeklyVolume, TrainingDay } from '@/lib/programBuilderEngine';
import { logAudit } from '@/lib/audit';

export type ReviewStatus = 'READY' | 'NEEDS_ADJUSTMENT' | 'STOP_AND_REVIEW' | 'INSUFFICIENT_DATA';

export interface ProgramReviewRecord {
  id: string;
  programId: string;
  programVersion: number;
  coachId: string;
  athleteId: string;
  status: ReviewStatus;
  findings: any[];
  coachDecision: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

const reviewHistoryStore: ProgramReviewRecord[] = [];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const programId = searchParams.get('programId');
  const history = programId
    ? reviewHistoryStore.filter(r => r.programId === programId)
    : reviewHistoryStore;
  return NextResponse.json({ success: true, history });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { program, assessment, coachId, athleteId } = body;

    if (!program || !coachId || !athleteId) {
      return NextResponse.json(
        { error: 'Missing required fields: program, coachId, athleteId' },
        { status: 400 }
      );
    }

    // 1. Deterministic Science & Readiness Evaluation First
    const days: TrainingDay[] = Array.isArray(program.days) ? program.days : [];
    const weeklyVolume = calculateWeeklyVolume(days);

    const contract = buildMegatronScienceContract(
      {
        goal: assessment?.goals?.primaryGoal || assessment?.goal,
        level: assessment?.training_experience?.level || assessment?.level,
        availableDays: assessment?.availability?.daysPerWeek || assessment?.availableDays,
        facilityType: assessment?.equipment_access?.facilityType || assessment?.facilityType,
        hasActiveInjury: assessment?.injuries_limitations?.hasInjuries ?? assessment?.hasActiveInjury,
        sleepHours: assessment?.lifestyle_recovery?.sleepHoursPerNight ?? assessment?.sleepHours,
        stressLevel: assessment?.lifestyle_recovery?.stressLevel ?? assessment?.stressLevel,
      },
      {
        daysPerWeek: program.splitDays || days.length,
        usesFst7: days.some(d => d.exercises?.some(e => e.setStructure === 'FST-7')),
        weeklySetsPerMuscle: weeklyVolume,
        requiredEquipment: program.requiredEquipment || [],
      }
    );

    const hasInsufficient = contract.findings.some(f => f.result === 'insufficient_data');
    const status: ReviewStatus = hasInsufficient
      ? 'INSUFFICIENT_DATA'
      : (contract.overallStatus as ReviewStatus);

    const whatIsCorrect = contract.findings
      .filter(f => f.result === 'pass')
      .map(f => f.explanation);

    const issuesFound = contract.findings
      .filter(f => f.result === 'fail' || f.result === 'warning' || f.result === 'insufficient_data')
      .map(f => ({
        ruleId: f.ruleId,
        severity: f.severity,
        explanation: f.explanation,
        recommendation: f.recommendation,
        sourceReference: f.sourceReference,
      }));

    const reviewPayload = {
      status,
      summary:
        status === 'READY'
          ? 'البرنامج متوافق مع قواعد علوم التدريب وبيانات التقييم المتاحة وجاهز لاعتماد المدرب.'
          : status === 'NEEDS_ADJUSTMENT'
            ? 'البرنامج قابل للتنفيذ لكن توجد ملاحظات تتطلب ضبطاً من المدرب.'
            : status === 'INSUFFICIENT_DATA'
              ? 'بيانات التقييم غير مكتملة لإصدار تقييم تدريبي دقيق.'
              : 'توجد تعارضات جوهرية مع السلامة أو الجدول أو المعدات وتتطلب مراجعة المدرب قبل الاعتماد.',
      what_is_correct: whatIsCorrect,
      issues_found: issuesFound,
      assessment_evidence: {
        goal: assessment?.goals?.primaryGoal || assessment?.goal || null,
        level: assessment?.training_experience?.level || assessment?.level || null,
        availableDays: assessment?.availability?.daysPerWeek || assessment?.availableDays || null,
        hasActiveInjury: assessment?.injuries_limitations?.hasInjuries ?? assessment?.hasActiveInjury ?? null,
      },
      program_evidence: {
        splitDays: program.splitDays || days.length,
        weeklyVolume,
      },
      recommended_changes: issuesFound.map(i => i.recommendation),
      numeric_adjustments: [],
      explanation: `تم تطبيق محرك قواعد التدريب (NASM OPT Phase ${contract.selectedNasmPhase.phase}) ومراجعة التوافق مع التقييم.`,
      rule_references: contract.findings.map(f => f.sourceReference),
      confidence: hasInsufficient ? 'insufficient_data' : 'high',
      missing_information: hasInsufficient ? ['experience_level', 'primary_goal'] : [],
      requires_coach_approval: true,
      mode: process.env.GEMINI_API_KEY ? 'llm_assisted' : 'deterministic_only',
      creditsConsumed: 0,
    };

    const record: ProgramReviewRecord = {
      id: `rev-${Date.now()}`,
      programId: program.id || 'draft-program',
      programVersion: program.version || 1,
      coachId,
      athleteId,
      status,
      findings: contract.findings,
      coachDecision: 'pending',
      createdAt: new Date().toISOString(),
    };
    reviewHistoryStore.unshift(record);

    await logAudit({
      action: 'ai.program_review',
      resourceType: 'plan',
      resourceId: record.programId,
      metadata: { status, findingsCount: contract.findings.length },
    });

    return NextResponse.json({ success: true, review: reviewPayload, record });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
