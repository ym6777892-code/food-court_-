export const ADMIN_USER_ID = '70adb9ae-f6c5-4226-a361-01aafd09d9dc';

export async function getAdminSession(supabase) {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const session = data?.session || null;
  const isAdmin = Boolean(session?.user && session.user.id === ADMIN_USER_ID);
  return { session, user: session?.user || null, isAdmin };
}

export function watchAdminAuth(supabase, callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    const isAdmin = Boolean(session?.user && session.user.id === ADMIN_USER_ID);
    callback({ session, user: session?.user || null, isAdmin });
  });
  return () => data?.subscription?.unsubscribe();
}

export async function signInAdmin(supabase, email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw error;
  if (data.user?.id !== ADMIN_USER_ID) {
    await supabase.auth.signOut();
    throw new Error('هذا الحساب ليس له صلاحية مدير.');
  }
  return data.user;
}

export async function signOutAdmin(supabase) {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
