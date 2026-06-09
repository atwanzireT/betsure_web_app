const SESSION_KEY = 'betsure_admin_session';

type StoredUser = {
  id: string;
  username?: string;
  email: string;
  phoneNumber?: string;
  role: 'super_admin' | 'admin' | 'user';
  subscriptionPlan?: string;
  isActive: boolean;
  loggedIn: true;
};

function storeUser(user: StoredUser) {
  if (typeof window !== 'undefined') localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearUser() {
  if (typeof window !== 'undefined') localStorage.removeItem(SESSION_KEY);
}

export async function login(identifier: string, password: string) {
  const loginId = identifier.trim();

  if (!loginId || !password) {
    clearUser();
    return { ok: false, message: 'Enter your registered username, email, or phone number and password.' };
  }

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: loginId, password }),
    });

    const result = await res.json().catch(() => ({}));

    if (!res.ok || !result.ok || !result.user) {
      clearUser();
      return { ok: false, message: result.message || 'Login failed.' };
    }

    storeUser({ ...result.user, loggedIn: true, isActive: true });
    return { ok: true, user: result.user };
  } catch {
    clearUser();
    return { ok: false, message: 'Could not reach the login server. Check your connection and try again.' };
  }
}

export async function logout() {
  clearUser();
}

export async function getCurrentUser(): Promise<StoredUser | null> {
  if (typeof window === 'undefined') return null;

  try {
    const user = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') as StoredUser | null;
    return user?.loggedIn === true && user.isActive !== false ? user : null;
  } catch {
    return null;
  }
}

export async function isAuthenticated() {
  return Boolean(await getCurrentUser());
}
