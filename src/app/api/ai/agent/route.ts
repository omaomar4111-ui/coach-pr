import { NextResponse } from 'next/server';
import {
  evaluateCoachAgentAction,
  suggestNextSetOverload,
  suggestExerciseSwap,
} from '@/lib/aiAgentOrchestrator';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mode, action, safetyStatus, hasActiveInjury, payload } = body;

    if (mode === 'athlete_overload') {
      const suggestion = suggestNextSetOverload(payload || {});
      return NextResponse.json({ success: true, mode, suggestion });
    }

    if (mode === 'athlete_swap') {
      const swap = suggestExerciseSwap(payload?.exerciseName || '');
      return NextResponse.json({ success: true, mode, swap });
    }

    const decision = evaluateCoachAgentAction({
      action: action || 'build_program',
      safetyStatus: safetyStatus || 'READY',
      hasActiveInjury: Boolean(hasActiveInjury),
      payload: payload || {},
    });

    return NextResponse.json({ success: true, decision });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
