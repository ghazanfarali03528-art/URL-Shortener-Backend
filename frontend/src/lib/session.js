const TOKEN_KEY = "snip_token";
const ANON_KEY = "snip_anon_id";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

function setTokenCookie(token) {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${TOKEN_KEY}=${encodeURIComponent(token)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
}

function clearTokenCookie() {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${TOKEN_KEY}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  setTokenCookie(token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  clearTokenCookie();
}

export function getAnonId() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ANON_KEY);
}

export function setAnonId(anonId) {
  if (typeof window === "undefined") return;
  if (anonId) window.localStorage.setItem(ANON_KEY, anonId);
}

export function clearAnonId() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ANON_KEY);
}

export function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
