import { API_BASE_URL } from "@/lib/config";
import { authHeaders, clearToken, getAnonId, getToken, setAnonId } from "@/lib/session";

async function request(path, options = {}) {
  const { auth = false, json, method = "GET", params } = options;
  const url = new URL(path, API_BASE_URL);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  const headers = {
    ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(auth ? authHeaders() : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: json !== undefined ? JSON.stringify(json) : undefined,
    cache: "no-store",
  });

  if (res.status === 204) return null;

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    if (res.status === 401) {
      clearToken();
      if (typeof window !== "undefined" && window.location.pathname.startsWith("/dashboard")) {
        const next = `${window.location.pathname}${window.location.search}`;
        window.location.replace(`/login?next=${encodeURIComponent(next)}`);
      }
    }
    const message =
      (data && typeof data === "object" && data.detail) ||
      (typeof data === "string" && data) ||
      `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function getApiErrorMessage(error, fallback = "Something went wrong") {
  if (!error) return fallback;
  if (typeof error === "string") return error;
  if (error.message) return error.message;
  return fallback;
}

function withAnon(params = {}) {
  const token = getToken();
  if (token) return params;
  const anonId = getAnonId();
  return anonId ? { ...params, anon_id: anonId } : params;
}

export async function register(payload) {
  const data = await request("/auth/register", { method: "POST", json: payload });
  return data;
}

export async function login(payload) {
  const data = await request("/auth/login", { method: "POST", json: payload });
  return data;
}

export async function getMe() {
  return request("/auth/me", { auth: true });
}

export async function createLink(payload) {
  const body = withAnon({ ...payload });
  const data = await request("/links", { method: "POST", json: body, auth: true });
  if (data?.anon_id) setAnonId(data.anon_id);
  return data;
}

export async function listLinks(params = {}) {
  return request("/links", { params: withAnon(params), auth: true });
}

export async function updateLink(linkId, payload) {
  return request(`/links/${linkId}`, {
    method: "PATCH",
    json: payload,
    params: withAnon(),
    auth: true,
  });
}

export async function deleteLink(linkId) {
  return request(`/links/${linkId}`, {
    method: "DELETE",
    params: withAnon(),
    auth: true,
  });
}

export async function getSummary() {
  return request("/analytics/summary", { params: withAnon(), auth: true });
}

export async function getOverview(params = {}) {
  return request("/analytics/overview", { params: withAnon(params), auth: true });
}

export async function getClicks(days = 30, params = {}) {
  return request("/analytics/clicks", { params: withAnon({ days, ...params }), auth: true });
}

export async function getTopLinks(limit = 5, params = {}) {
  return request("/analytics/top-links", { params: withAnon({ limit, ...params }), auth: true });
}

export async function getCountries(limit = 10, params = {}) {
  return request("/analytics/countries", { params: withAnon({ limit, ...params }), auth: true });
}

export async function getHeatmap(days = 30, params = {}) {
  return request("/analytics/heatmap", { params: withAnon({ days, ...params }), auth: true });
}
