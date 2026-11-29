export { createClient as createBrowserClient } from '@/infrastructure/supabase/client';
export { createClient as createServerClient } from '@/infrastructure/supabase/server';
export { supabaseAdmin } from '@/infrastructure/supabase/admin';
export { updateSession } from '@/infrastructure/supabase/proxy';

export type { Database, Json } from '@/infrastructure/supabase/types/database.types';
export type {
  DbTask,
  DbTaskForSubtaskGeneration,
  DbTaskInsert,
  DbTaskRow,
  DbTaskUpdate,
} from '@/infrastructure/supabase/types/database-task.types';
export type { DbAiGenerationUpdate } from '@/infrastructure/supabase/types/database-ai.types';
