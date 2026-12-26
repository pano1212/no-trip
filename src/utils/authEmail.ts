const DEFAULT_DOMAIN = "gmail.com";

export function getAuthEmailDomain() {
  const fromEnv = import.meta.env.VITE_AUTH_EMAIL_DOMAIN?.trim();
  const domain = fromEnv ? fromEnv.replace(/^@/, "") : DEFAULT_DOMAIN;
  return domain.toLowerCase();
}

export function getAuthEmailSuffix() {
  return `@${getAuthEmailDomain()}`;
}

export function isFullEmailLogin(value: string): boolean {
  return value.trim().includes("@");
}

/** Register: local username only (strip auto suffix if pasted). */
export function normalizeUsernameInput(value: string): string {
  let local = value.trim();
  if (!local) return "";
  if (local.includes("@")) {
    local = local.split("@")[0] ?? "";
  }
  const suffix = getAuthEmailSuffix();
  if (local.toLowerCase().endsWith(suffix)) {
    local = local.slice(0, local.length - suffix.length);
  }
  return local;
}

/** Login: username or full email (legacy / other domains). Keep raw while typing. */
export function normalizeLoginInput(value: string): string {
  if (value.includes("@")) return value;

  const suffix = getAuthEmailSuffix();
  const lower = value.toLowerCase();
  if (lower.endsWith(suffix)) {
    return value.slice(0, value.length - suffix.length);
  }
  return value;
}

/** Map username or full email to Firebase email/password identifier. */
export function toAuthEmail(identifier: string): string {
  const trimmed = identifier.trim();
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();
  if (trimmed.includes("@")) return lower;
  const local = normalizeLoginInput(trimmed).trim().toLowerCase();
  if (!local) return "";
  return `${local}@${getAuthEmailDomain()}`;
}

/** Show username without internal @domain suffix in the UI. */
export function formatAuthLoginId(email: string | null | undefined): string {
  if (!email) return "";
  const suffix = `@${getAuthEmailDomain()}`;
  if (email.toLowerCase().endsWith(suffix)) {
    return email.slice(0, -suffix.length);
  }
  return email;
}

export function isValidUsername(username: string): boolean {
  const value = username.trim();
  if (value.includes("@")) return false;
  return /^[a-z0-9][a-z0-9._-]{2,31}$/i.test(value);
}
