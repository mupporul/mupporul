import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';

const assetBlobCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string>>();

export function clearStorybookAssetCache(): void {
  for (const url of assetBlobCache.values()) {
    try {
      URL.revokeObjectURL(url);
    } catch {}
  }
  assetBlobCache.clear();
  inFlightRequests.clear();
}

async function getCachedBlobUrl(filename: string): Promise<string> {
  if (assetBlobCache.has(filename)) {
    return assetBlobCache.get(filename)!;
  }
  if (inFlightRequests.has(filename)) {
    return inFlightRequests.get(filename)!;
  }

  const req = api
    .fetchStorybookAssetBlobUrl(filename)
    .then((blobUrl) => {
      assetBlobCache.set(filename, blobUrl);
      inFlightRequests.delete(filename);
      return blobUrl;
    })
    .catch((err) => {
      inFlightRequests.delete(filename);
      throw err;
    });

  inFlightRequests.set(filename, req);
  return req;
}

interface ProtectedStoryImageProps {
  filename: string;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
}

export const ProtectedStoryImage: React.FC<ProtectedStoryImageProps> = ({
  filename,
  alt,
  className = '',
  fallback = null,
}) => {
  const [src, setSrc] = useState<string | null>(() => {
    if (!filename) return null;
    if (filename.startsWith('data:') || filename.startsWith('blob:')) return filename;
    return assetBlobCache.get(filename) ?? null;
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!filename) {
      setFailed(true);
      return;
    }
    if (filename.startsWith('data:') || filename.startsWith('blob:')) {
      setSrc(filename);
      setFailed(false);
      return;
    }

    const cached = assetBlobCache.get(filename);
    if (cached) {
      setSrc(cached);
      setFailed(false);
      return;
    }

    setFailed(false);
    getCachedBlobUrl(filename)
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [filename]);

  if (failed || !src) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
