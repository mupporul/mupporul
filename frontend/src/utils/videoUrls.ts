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

export function getTempleVideoUrls(temple?: { videoUrls?: string[]; videoUrl?: string } | null): string[] {
  if (!temple) return [];
  return normalizeTempleVideoUrls(temple.videoUrls, temple.videoUrl);
}

/**
 * Converts watch, youtu.be, shorts, or embed YouTube URLs into an autoplay embed URL.
 */
export function getYouTubeEmbedUrl(rawUrl: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';
  try {
    if (url.includes('youtube.com/embed/')) {
      return url.includes('autoplay=') ? url : `${url}${url.includes('?') ? '&' : '?'}autoplay=1`;
    }
    if (url.includes('youtube.com/shorts/')) {
      const videoId = url.split('youtube.com/shorts/')[1]?.split(/[?&#/]/)[0];
      if (videoId) return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
    if (url.includes('youtube.com/watch')) {
      const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
      const videoId = parsed.searchParams.get('v');
      if (videoId) return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split(/[?&#/]/)[0];
      if (videoId) return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
    return url;
  } catch {
    return url;
  }
}
