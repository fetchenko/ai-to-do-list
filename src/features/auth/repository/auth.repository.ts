import { runClientSupabaseQuery } from '@/client/errors/from-supabase-error';
import { DEFAULT_REDIRECTS, ROUTES } from '@/app/config/routes.config';
import {
  LoginInput,
  ResetPasswordInput,
  SignupInput,
  UpdatePasswordInput,
} from '@/features/auth/schema/auth';
import { createClient } from '@/infrastructure/supabase/client';

async function runAuthRequest<T>(request: () => Promise<{ data: T; error: unknown }>): Promise<T> {
  try {
    return await runClientSupabaseQuery(request());
  } catch (error) {
    throw error;
  }
}

export async function signInWithPassword({ email, password }: LoginInput) {
  const supabase = createClient();
  return runAuthRequest(() => supabase.auth.signInWithPassword({ email, password }));
}

export async function resetPasswordForEmail({ email }: ResetPasswordInput) {
  const supabase = createClient();
  return runAuthRequest(() => supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}${ROUTES.authUpdatePassword}`,
  }));
}

export async function signUp({ email, password }: SignupInput) {
  const supabase = createClient();
  return runAuthRequest(() => supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}${DEFAULT_REDIRECTS.authenticated}`,
    },
  }));
}

export async function updatePassword({ password }: UpdatePasswordInput) {
  const supabase = createClient();
  return runAuthRequest(() => supabase.auth.updateUser({ password }));
}

export async function logout() {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) {
    const { toClientSupabaseError } = await import('@/client/errors/from-supabase-error');
    throw toClientSupabaseError(error);
  }
}
