// ------------------------------------------------------------------
// Supabase client setup
// ------------------------------------------------------------------

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = "https://ujjxznrpblpxrrmjdeix.supabase.co";

const SUPABASE_ANON_KEY =
  "sb_publishable_V-l3CmvHxiLzclot105yRQ_KdgF99t5";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);