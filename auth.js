import { supabase } from './supabase-client.js';

export async function signUp(email, password) {
  return await supabase.auth.signUp({ email, password });
}

export async function signIn(email, password) {
  return await supabase.auth.signInWithPassword({ email, password });
}

export async function signOut() {
  await supabase.auth.signOut();
  window.location.href = 'login.html';
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user;
}

/** Call on login.html / signup.html — sends an already-signed-in visitor straight
 *  to the dashboard instead of showing them the auth form again. */
export async function redirectIfAuthed() {
  const user = await getCurrentUser();
  if (user) {
    window.location.href = 'dashboard.html';
  }
}

/** Call at the top of any page that requires login. Redirects if not signed in. */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}
