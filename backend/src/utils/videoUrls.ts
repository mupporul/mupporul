function extractUrlsFromValue(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((v): v is string => typeof v === 'string')
      .map(v => v.trim())
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((v): v is string => typeof v === 'string')
            .map(v => v.trim())
            .filter(Boolean);
        }
      } catch {
        // treat as plain string below
      }
    }
    return trimmed
      .split(/\r?\n+/)
      .map(line => line.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Normalizes primary videoUrl + optional videoUrls list into a deduplicated ordered array.
 * When `videoUrls` is explicitly provided (even as `[]`), it takes precedence over `videoUrl`
 * unless `videoUrls` is undefined.
 */
export function normalizeTempleVideoUrls(videoUrls?: unknown, videoUrl?: unknown): string[] {
  const fromArray = videoUrls !== undefined ? extractUrlsFromValue(videoUrls) : [];
  const fromSingle = extractUrlsFromValue(videoUrl);

  const combined =
    videoUrls !== undefined
      ? fromArray.length > 0
        ? fromArray
        : fromSingle
      : fromSingle;

  return Array.from(new Set(combined));
}

export function resolvePrimaryVideoUrl(videoUrls?: unknown, videoUrl?: unknown): string {
  return normalizeTempleVideoUrls(videoUrls, videoUrl)[0] || '';
}
