(function () {
  const SUPABASE_URL = 'https://armxlfhlyrwfloyesdoi.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_-EuXgfxpWix0YiVxy49Z0A_ejsqUd5X';
  const ADMIN_USER_ID = '04ee404b-fcc7-4886-9f47-ccc0d5e79484';
  const STORAGE_KEY = 'fc_admin_session_v1';
  const listeners = new Set();

  function readStored() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.access_token ? parsed : null;
    } catch (_e) {
      return null;
    }
  }

  function writeStored(session) {
try {
  if (!session) localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
} catch (_e) {}
const user = session && session.user ? session.user : null;
const payload = { session: session || null, user: user, isAdmin: Boolean(user && user.id === ADMIN_USER_ID) };
listeners.forEach(function (cb) { try { cb(payload); } catch (_e) {} });
}

  function isExpired(session) {
    if (!session || !session.expires_at) return true;
    const nowSec = Math.floor(Date.now() / 1000);
    return Number(session.expires_at) <= (nowSec + 30);
  }

  async function refreshSession(refreshToken) {
    if (!refreshToken) return null;
    const res = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ refresh_token: refreshToken })
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || !data.user || data.user.id !== ADMIN_USER_ID) return null;
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at,
      user: data.user
    };
    writeStored(session);
    return session;
  }

  async function getSession() {
    let session = readStored();
    if (!session) return { session: null, user: null, isAdmin: false };
    if (isExpired(session)) {
      session = await refreshSession(session.refresh_token);
      if (!session) {
        writeStored(null);
        return { session: null, user: null, isAdmin: false };
      }
    }
    const isAdmin = Boolean(session.user && session.user.id === ADMIN_USER_ID);
    return { session: session, user: session.user || null, isAdmin: isAdmin };
  }

  function onAuthChange(callback) {
if (typeof callback !== 'function') return function () {};
listeners.add(callback);
return function () { listeners.delete(callback); };
}

  async function signIn(email, password) {
    const res = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: String(email || '').trim().toLowerCase(),
        password: String(password || '')
      })
    });
    const data = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      throw new Error(data.msg || data.error_description || 'بيانات الدخول غير صحيحة.');
    }
    const user = data.user || null;
    if (!user || user.id !== ADMIN_USER_ID) {
      throw new Error('هذا الحساب ليس له صلاحية مدير.');
    }
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at,
      user: user
    };
    writeStored(session);
    return user;
  }

  async function signOut() {
    const session = readStored();
    if (session && session.access_token) {
      await fetch(SUPABASE_URL + '/auth/v1/logout', {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + session.access_token
        }
      }).catch(function () {});
    }
    writeStored(null);
  }

  function getAccessToken() {
    const session = readStored();
    return session && session.access_token ? session.access_token : null;
  }

  window.FoodCourtAdminAuth = {
    ADMIN_USER_ID: ADMIN_USER_ID,
    getSession: getSession,
    onAuthChange: onAuthChange,
    signIn: signIn,
    signOut: signOut,
    getAccessToken: getAccessToken
  };
})();