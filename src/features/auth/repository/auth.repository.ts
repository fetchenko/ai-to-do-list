import { DEFAULT_REDIRECTS, ROUTES } from '@/app/config/routes.config';
import {
  LoginInput,
  ResetPasswordInput,
  SignupInput,
  UpdatePasswordInput,
} from '@/features/auth/schema/auth';
import { createClient } from '@/infrastructure/supabase/client';
import { parseSupabaseError } from '@/infrastructure/supabase/errors/parse-supabase-error';

function toSupabaseError(error: unknown): Error {
  const parsedError = parseSupabaseError(error);

  return new Error(parsedError?.message ?? 'Something went wrong.');
}

export async function signInWithPassword({ email, password }: LoginInput) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw toSupabaseError(error);
  }

  return data;
}

export async function resetPasswordForEmail({ email }: ResetPasswordInput) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}${ROUTES.authUpdatePassword}`,
  });

  if (error) {
    throw toSupabaseError(error);
  }

  return data;
}

export async function signUp({ email, password }: SignupInput) {
  const supabase = createClient();

  const { error, data } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}${DEFAULT_REDIRECTS.authenticated}`,
    },
  });

  if (error) {
    throw toSupabaseError(error);
  }

  return data;
}

export async function updatePassword({ password }: UpdatePasswordInput) {
  const supabase = createClient();

  const { error, data } = await supabase.auth.updateUser({ password });

  if (error) {
    throw toSupabaseError(error);
  }

  return data;
}

export async function logout() {
  const supabase = createClient();

  const { error } = await supabase.auth.signOut({
    scope: 'local',
  });

  if (error) {
    throw toSupabaseError(error);
  }
}
