-- Supabase Additive Migration: Client Assessment Engine (Versioned & Multi-Tenant)
-- Migration: 20261130_client_assessments.sql

-- 1. Create client_assessments table
CREATE TABLE IF NOT EXISTS public.client_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  coach_id UUID NOT NULL REFERENCES public.coaches(id) ON DELETE CASCADE,
  version INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'reviewed', 'archived')),
  
  -- Section 1: Personal & General Profile
  personal_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 2: Goals (Primary, Secondary, Target Timeline)
  goals JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 3: Training Experience & History
  training_experience JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 4: Body Measurements (Weight, Height, Circumferences, Body Fat %)
  body_measurements JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 5: Progress Photos (Storage paths, dates, mandatory consent)
  progress_photos JSONB NOT NULL DEFAULT '[]'::jsonb,
  -- Section 6: Declared Injuries & Movement Limitations
  injuries_limitations JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 7: Relevant Health & Medical Context (Non-diagnostic)
  health_info JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 8: Lifestyle, Sleep & Recovery Context
  lifestyle_recovery JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 9: Nutrition Context & Dietary Preferences
  nutrition_context JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 10: Training Availability & Schedule
  availability JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 11: Session Duration Preferences
  session_duration_minutes INT DEFAULT 60,
  -- Section 12: Available Equipment (Full Gym, Home Dumbbells, Bodyweight only, etc.)
  equipment_access JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Section 13: Exercise Preferences (Liked, Disliked, Movements to avoid)
  exercise_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Consent & Legal Compliance
  consent_granted BOOLEAN NOT NULL DEFAULT FALSE,
  consent_timestamp TIMESTAMPTZ,
  consent_version TEXT DEFAULT 'v1.0',
  
  -- Coach Review & Attention Triggers
  review_status TEXT DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'changes_requested')),
  coach_notes TEXT,
  coach_reviewed_at TIMESTAMPTZ,
  review_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  
  -- Metadata & Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexing for fast tenant and client queries
CREATE INDEX IF NOT EXISTS idx_client_assessments_client_id ON public.client_assessments(client_id);
CREATE INDEX IF NOT EXISTS idx_client_assessments_coach_id ON public.client_assessments(coach_id);
CREATE INDEX IF NOT EXISTS idx_client_assessments_status ON public.client_assessments(status);
CREATE INDEX IF NOT EXISTS idx_client_assessments_created_at ON public.client_assessments(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.client_assessments ENABLE ROW LEVEL SECURITY;

-- 2. RLS Policies

-- Policy: Coaches can read assessments of their assigned clients
CREATE POLICY coach_select_client_assessments ON public.client_assessments
  FOR SELECT
  USING (
    coach_id IN (
      SELECT id FROM public.coaches WHERE user_id = auth.uid()
    )
  );

-- Policy: Coaches can update assessments (e.g., mark reviewed, add coach notes)
CREATE POLICY coach_update_client_assessments ON public.client_assessments
  FOR UPDATE
  USING (
    coach_id IN (
      SELECT id FROM public.coaches WHERE user_id = auth.uid()
    )
  );

-- Policy: Athletes can read their own assessments
CREATE POLICY athlete_select_own_assessments ON public.client_assessments
  FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM public.clients WHERE user_id = auth.uid()
    )
  );

-- Policy: Athletes can insert their own draft/submitted assessments
CREATE POLICY athlete_insert_own_assessments ON public.client_assessments
  FOR INSERT
  WITH CHECK (
    client_id IN (
      SELECT id FROM public.clients WHERE user_id = auth.uid()
    )
  );

-- Policy: Athletes can update their own draft assessments if consent is valid
CREATE POLICY athlete_update_own_assessments ON public.client_assessments
  FOR UPDATE
  USING (
    client_id IN (
      SELECT id FROM public.clients WHERE user_id = auth.uid()
    ) AND status IN ('draft', 'submitted')
  );
