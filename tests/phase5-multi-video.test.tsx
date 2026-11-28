import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { normalizeTempleVideoUrls as normalizeBackendVideos } from '../backend/src/utils/videoUrls';
import {
  getTempleVideoUrls,
  getYouTubeEmbedUrl,
  normalizeTempleVideoUrls as normalizeFrontendVideos,
} from '../frontend/src/utils/videoUrls';
import { VideoModal } from '../frontend/src/components/VideoModal';
import * as AppContextModule from '../frontend/src/context/AppContext';

describe('Phase 5: Multiple YouTube Video URLs Support', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('normalizes legacy single videoUrl and multi videoUrls cleanly on frontend & backend', () => {
    const legacyOnly = {
      videoUrl: 'https://www.youtube.com/watch?v=pX5VBhaVPas',
    };
    expect(getTempleVideoUrls(legacyOnly)).toEqual([
      'https://www.youtube.com/watch?v=pX5VBhaVPas',
    ]);
    expect(normalizeBackendVideos(undefined, legacyOnly.videoUrl)).toEqual([
      'https://www.youtube.com/watch?v=pX5VBhaVPas',
    ]);

    const multi = [
      'https://www.youtube.com/watch?v=abc123',
      ' https://youtu.be/xyz789 ',
      'https://www.youtube.com/watch?v=abc123',
      '',
    ];
    expect(normalizeFrontendVideos(multi, 'https://www.youtube.com/watch?v=abc123')).toEqual([
      'https://www.youtube.com/watch?v=abc123',
      'https://youtu.be/xyz789',
    ]);
    expect(normalizeBackendVideos(multi, undefined)).toEqual([
      'https://www.youtube.com/watch?v=abc123',
      'https://youtu.be/xyz789',
    ]);
  });

  it('converts watch, youtu.be, and shorts links to YouTube embed URLs', () => {
    expect(getYouTubeEmbedUrl('https://www.youtube.com/watch?v=pX5VBhaVPas&t=12s')).toBe(
      'https://www.youtube.com/embed/pX5VBhaVPas?autoplay=1'
    );
    expect(getYouTubeEmbedUrl('https://youtu.be/xyz789?si=share')).toBe(
      'https://www.youtube.com/embed/xyz789?autoplay=1'
    );
    expect(getYouTubeEmbedUrl('https://www.youtube.com/shorts/shortId99?feature=share')).toBe(
      'https://www.youtube.com/embed/shortId99?autoplay=1'
    );
  });

  it('renders video switcher buttons inside VideoModal and switches active iframe when multiple URLs exist', () => {
    const closeVideoModal = vi.fn();
    vi.spyOn(AppContextModule, 'useApp').mockReturnValue({
      videoModalUrl: {
        url: 'https://www.youtube.com/watch?v=firstVid',
        urls: [
          'https://www.youtube.com/watch?v=firstVid',
          'https://youtu.be/secondVid',
        ],
        title: 'Vaitheeswaran Koil',
        initialIndex: 0,
      },
      closeVideoModal,
      isMobileFrame: false,
    } as any);

    render(<VideoModal />);

    expect(screen.getByText(/Vaitheeswaran Koil — Video Tour \(1\/2\)/)).toBeInTheDocument();
    const iframe = screen.getByTitle('Vaitheeswaran Koil Video 1') as HTMLIFrameElement;
    expect(iframe.src).toContain('https://www.youtube.com/embed/firstVid');

    fireEvent.click(screen.getByRole('button', { name: 'Video 2' }));
    expect(screen.getByText(/Vaitheeswaran Koil — Video Tour \(2\/2\)/)).toBeInTheDocument();
    const secondIframe = screen.getByTitle('Vaitheeswaran Koil Video 2') as HTMLIFrameElement;
    expect(secondIframe.src).toContain('https://www.youtube.com/embed/secondVid');
  });
});
