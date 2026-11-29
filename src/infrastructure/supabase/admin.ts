import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { clientEnv } from '@/shared/env/client-env';
import { getSupabaseServerEnv } from '@/shared/env/server-env';

import type { Database } from '@/infrastructure/supabase/types/database.types';

let adminClient: SupabaseClient<Database> | undefined;

function getAdminClient() {
  if (!adminClient) {
    const { SUPABASE_SERVICE_ROLE_KEY } = getSupabaseServerEnv();

    adminClient = createClient<Database>(
      clientEnv.NEXT_PUBLIC_SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  }

  return adminClient;
}

export const supabaseAdmin = new Proxy({} as SupabaseClient<Database>, {
  get(_target, property) {
    const client = getAdminClient();
    const value = Reflect.get(client, property, client);

    return typeof value === 'function' ? value.bind(client) : value;
  },
});
