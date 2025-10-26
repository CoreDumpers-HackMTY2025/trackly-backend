import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env';

export const supabase =
  env.supabaseUrl && env.supabaseServiceKey
    ? createClient(env.supabaseUrl, env.supabaseServiceKey)
    : undefined;