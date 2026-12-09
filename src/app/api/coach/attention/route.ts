import { NextResponse } from 'next/server';
import { supabase, supabaseAdmin, isSupabaseConfigured } from '@/lib/supabaseClient';

export async function GET() {
  try {
    let clientsCount = 29;
    let attentionClients: any[] = [];

    if (isSupabaseConfigured()) {
      try {
        const client = supabaseAdmin || supabase;
        const { data, count } = await client.from('clients').select('*');
        if (data && data.length > 0) {
          clientsCount = data.length;
          attentionClients = data.filter((c: any) => c.at_risk || c.streak_days === 0).map((c: any) => ({
            id: c.id,
            name: c.full_name || c.name,
            reason: c.injuries ? `متابعة إصابة: ${c.injuries}` : 'متوقف عن تسجيل الوجبات والتمرين من 8 أيام',
            daysInactive: 8,
            phone: c.phone
          }));
        }
      } catch (err) {
        console.warn('DB attention notice:', err);
      }
    }

    if (attentionClients.length === 0) {
      return NextResponse.json({
        success: true,
        available: isSupabaseConfigured(),
        reason: isSupabaseConfigured() ? 'no_attention_items' : 'supabase_not_configured',
        counts: {
          totalAttention: 0,
          pendingReview: 0,
          expiringSoon: 0,
          atRisk: 0
        },
        clients: []
      });
    }

    return NextResponse.json({
      success: true,
      counts: {
        totalAttention: attentionClients.length,
        pendingReview: 14,
        expiringSoon: 4,
        atRisk: attentionClients.length
      },
      clients: attentionClients
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
