(function () {
  const ADMIN_USER_ID = '70adb9ae-f6c5-4226-a361-01aafd09d9dc';

  function getClient() {
    return window.supabaseClient || window.sb || window.supabase || null;
  }

  async function getSession() {
    const client = getClient();
    if (!client || !client.auth) return { session: null, user: null, isAdmin: false };
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    const session = data && data.session ? data.session : null;
    const user = session && session.user ? session.user : null;
    return { session, user, isAdmin: Boolean(user && user.id === ADMIN_USER_ID) };
  }

  function onAuthChange(callback) {
    const client = getClient();
    if (!client || !client.auth) return function () {};
    const res = client.auth.onAuthStateChange(function (_event, session) {
      const user = session && session.user ? session.user : null;
      callback({ session: session || null, user: user, isAdmin: Boolean(user && user.id === ADMIN_USER_ID) });
    });
    return function () {
      if (res && res.data && res.data.subscription) res.data.subscription.unsubscribe();
    };
  }

  async function signIn(email, password) {
    const client = getClient();
    if (!client || !client.auth) throw new Error('تعذر تهيئة عميل Supabase.');
    const { data, error } = await client.auth.signInWithPassword({
      email: String(email || '').trim().toLowerCase(),
      password: String(password || '')
    });
    if (error) throw error;
    const user = data && data.user ? data.user : null;
    if (!user || user.id !== ADMIN_USER_ID) {
      await client.auth.signOut();
      throw new Error('هذا الحساب ليس له صلاحية مدير.');
    }
    return user;
  }

  async function signOut() {
    const client = getClient();
    if (!client || !client.auth) return;
    const { error } = await client.auth.signOut();
    if (error) throw error;
  }

  window.FoodCourtAdminAuth = {
    ADMIN_USER_ID: ADMIN_USER_ID,
    getSession: getSession,
    onAuthChange: onAuthChange,
    signIn: signIn,
    signOut: signOut
  };
})();