import { toClientError } from '@/client/errors/to-client-error';
import { DEFAULT_REDIRECTS, ROUTES } from '@/app/config/routes.config';
import {
  LoginInput,
  ResetPasswordInput,
  SignupInput,
  UpdatePasswordInput,
} from '@/features/auth/schema/auth';
import { parseSupabaseError } from '@/infrastructure/supabase';
import { createClient } from '@/infrastructure/supabase/client';

export async function signInWithPassword({ email, password }: LoginInput) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw toClientError(parseSupabaseError(error));
  }

  return data;
}

export async function resetPasswordForEmail({ email }: ResetPasswordInput) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}${ROUTES.authUpdatePassword}`,
  });

  if (error) {
    throw toClientError(parseSupabaseError(error));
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
    throw toClientError(parseSupabaseError(error));
  }

  return data;
}

export async function updatePassword({ password }: UpdatePasswordInput) {
  const supabase = createClient();

  const { error, data } = await supabase.auth.updateUser({ password });

  if (error) {
    throw toClientError(parseSupabaseError(error));
  }

  return data;
}

export async function logout() {
  const supabase = createClient();

  const { error } = await supabase.auth.signOut({
    scope: 'local',
  });

  if (error) {
    throw toClientError(parseSupabaseError(error));
  }
}
