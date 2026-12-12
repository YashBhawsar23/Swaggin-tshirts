/**
 * Allow only internal relative redirect paths (prevents open redirect attacks).
 */
export function sanitizeRedirectPath(redirectParam, fallback = '/') {
  if (typeof redirectParam !== 'string') return fallback;
  const trimmed = redirectParam.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.includes('\\')
  ) {
    return fallback;
  }
  return trimmed;
}

/**
 * Allow only safe http/https URLs for external links such as courier tracking.
 */
export function sanitizeExternalUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Safely parse JSON stored in localStorage without crashing on malformed entries.
 */
export function safeStorageGetJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
    return fallback;
  }
}
