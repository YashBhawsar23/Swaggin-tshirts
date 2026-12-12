const SENSITIVE_KEY_PATTERN =
  /pass(word)?|secret|token|jwt|cookie|authorization|signature|apikey|keysecret|private/i;

/**
 * Recursively redact sensitive credentials and tokens before logging.
 */
export function redactSensitive(value, depth = 0) {
  if (depth > 5) return '[MAX_DEPTH]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') {
    return value.length > 300 ? `${value.slice(0, 300)}...[truncated]` : value;
  }
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => redactSensitive(item, depth + 1));
  }

  const sanitized = {};
  for (const [key, val] of Object.entries(value)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = redactSensitive(val, depth + 1);
    }
  }
  return sanitized;
}

/**
 * Emit structured security audit logs without exposing secrets or raw PII tokens.
 */
export function logSecurityEvent(level, event, details = {}) {
  if (process.env.NODE_ENV === 'test' && process.env.SECURITY_LOG_TEST !== 'true') {
    return;
  }

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...redactSensitive(details),
  };

  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.info(line);
  }
}

export default { logSecurityEvent, redactSensitive };
