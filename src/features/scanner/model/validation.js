// Pure client-side validation: catches obvious typos before a network call.
export function validateUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return 'Enter a URL to scan';
  if (/\s/.test(trimmed)) return 'URL must not contain spaces';
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`);
    if (!url.hostname.includes('.')) return 'URL must contain a domain, e.g. example.com';
  } catch {
    return 'This does not look like a valid URL';
  }
  return null;
}
