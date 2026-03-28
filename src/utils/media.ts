export function resolveMediaUrl(url?: string | null) {
  const raw = (url || "").trim();
  if (!raw) return null;

  const lower = raw.toLowerCase();
  if (lower === "null" || lower === "undefined") return null;

  // Protocol-relative URL.
  if (raw.startsWith("//")) return `https:${raw}`;

  // Common case: hostname-only (missing protocol)
  if (/^res\.cloudinary\.com\//i.test(raw)) return `https://${raw}`;

  // Already absolute.
  if (/^https?:\/\//i.test(raw)) return raw;

  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");
  if (!base) return raw;

  // Relative API-served paths.
  if (raw.startsWith("/")) return `${base}${raw}`;
  return `${base}/${raw}`;
}

function stripWrappingQuotes(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function extractMediaUrl(value: unknown): string | null {
  if (typeof value === "string") {
    const cleaned = stripWrappingQuotes(value);
    if (!cleaned) return null;
    const lower = cleaned.toLowerCase();
    if (lower === "null" || lower === "undefined") return null;
    return cleaned;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const extracted = extractMediaUrl(item);
      if (extracted) return extracted;
    }
    return null;
  }

  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return (
      extractMediaUrl(obj.secure_url) ||
      extractMediaUrl(obj.secureUrl) ||
      extractMediaUrl(obj.url) ||
      extractMediaUrl(obj.src) ||
      extractMediaUrl(obj.path) ||
      extractMediaUrl(obj.location) ||
      extractMediaUrl(obj.image) ||
      extractMediaUrl(obj.imageUrl) ||
      extractMediaUrl(obj.imgUrl) ||
      null
    );
  }

  return null;
}

export function pickMediaUrl(...values: unknown[]) {
  for (const value of values) {
    const extracted = extractMediaUrl(value);
    if (extracted) return extracted;
  }
  return null;
}
