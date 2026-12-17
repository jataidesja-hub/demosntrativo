import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_ALBUMS,
  DEFAULT_BOOKS,
  DEFAULT_GARMENTS,
  type AlbumItem,
  type BookItem,
  type GarmentItem,
  type MangaSeriesGroup,
} from '../data/showcaseData';

export interface DriveCatalogState {
  loading: boolean;
  syncedAt: string | null;
  mangaSeries: MangaSeriesGroup[];
  books: BookItem[];
  albums: AlbumItem[];
  garments: GarmentItem[];
  driveCounts: {
    books: number;
    albums: number;
    garments: number;
  };
  refresh: () => Promise<void>;
}

/**
 * Converts a Spotify or YouTube URL into a clean iframe embed URL.
 */
export function parseExternalMusicEmbed(rawUrl: string): {
  provider: 'spotify' | 'youtube' | null;
  embedUrl: string | null;
  label: string;
} {
  const input = rawUrl.trim();
  if (!input) return { provider: null, embedUrl: null, label: '' };

  // Spotify: track, album, playlist, artist
  const spMatch = input.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist)\/([a-zA-Z0-9]+)/i
  );
  if (spMatch) {
    const [, kind, id] = spMatch;
    return {
      provider: 'spotify',
      embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
      label: `Spotify ${kind.toUpperCase()}`,
    };
  }

  // YouTube Playlist
  const ytList = input.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  if (ytList && /youtu\.?be/i.test(input)) {
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube.com/embed/videoseries?list=${ytList[1]}&autoplay=1`,
      label: 'YouTube Playlist',
    };
  }

  // YouTube Video
  const ytVid = input.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|music\.youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/
  );
  if (ytVid) {
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytVid[1]}?autoplay=1`,
      label: 'YouTube Player',
    };
  }

  return { provider: null, embedUrl: null, label: '' };
}

export function useDriveCatalog(): DriveCatalogState {
  const [loading, setLoading] = useState(true);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [mangaSeries, setMangaSeries] = useState<MangaSeriesGroup[]>([]);
  const [books, setBooks] = useState<BookItem[]>(DEFAULT_BOOKS);
  const [albums, setAlbums] = useState<AlbumItem[]>(DEFAULT_ALBUMS);
  const [garments, setGarments] = useState<GarmentItem[]>(DEFAULT_GARMENTS);
  const [driveCounts, setDriveCounts] = useState({ books: 0, albums: 0, garments: 0 });

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/drive', { cache: 'no-store' });
      if (!res.ok) throw new Error('Drive API unavailable locally');
      const data = await res.json();

      const liveSeries: MangaSeriesGroup[] = Array.isArray(data.mangaSeries) ? data.mangaSeries : [];
      const liveBooks: BookItem[] = Array.isArray(data.books) ? data.books : [];
      const liveAlbums: AlbumItem[] = Array.isArray(data.albums) ? data.albums : [];
      const liveGarments: GarmentItem[] = Array.isArray(data.garments) ? data.garments : [];

      setDriveCounts({
        books: liveBooks.length,
        albums: liveAlbums.length,
        garments: liveGarments.length,
      });

      setMangaSeries(liveSeries);
      setBooks(liveBooks.length > 0 ? liveBooks : DEFAULT_BOOKS);
      setAlbums(liveAlbums.length > 0 ? liveAlbums : DEFAULT_ALBUMS);
      setGarments(liveGarments.length > 0 ? liveGarments : DEFAULT_GARMENTS);
      setSyncedAt(data.syncedAt || new Date().toISOString());
    } catch {
      setMangaSeries([]);
      setBooks(DEFAULT_BOOKS);
      setAlbums(DEFAULT_ALBUMS);
      setGarments(DEFAULT_GARMENTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    loading,
    syncedAt,
    mangaSeries,
    books,
    albums,
    garments,
    driveCounts,
    refresh,
  };
}
