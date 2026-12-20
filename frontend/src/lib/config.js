export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function shortLinkUrl(slug) {
  return `${API_BASE_URL}/r/${slug}`;
}

export function shortLinkLabel(slug) {
  try {
    const url = new URL(API_BASE_URL);
    return `${url.host}/r/${slug}`;
  } catch {
    return `/r/${slug}`;
  }
}
