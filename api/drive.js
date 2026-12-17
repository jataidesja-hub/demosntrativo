export const config = {
  runtime: 'edge',
};

const ROOT_FOLDER_ID = '1sfG-75qIYONXJ44a_BfQeLbONGjSihKa';
const KNOWN_SUBFOLDERS = {
  livros: '1_1gOuPUnsDzlwx9h-nZBbGQEKRxmpbhv',
  musicas: '1eCn2rmXz9EsP0QVuIyLWuNdJw7GZqOkr',
  roupas: '18KU9eSAlinkGXEdv5ESoXbeJfP1wsbDV',
};

const PDF_EXT = /\.pdf$/i;
const AUDIO_EXT = /\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i;
const IMAGE_EXT = /\.(jpg|jpeg|png|webp|gif|avif|bmp)$/i;

function decodeHtmlEntities(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .normalize('NFC')
    .trim();
}

function cleanFileTitle(name) {
  return name
    .replace(/\.(pdf|mp3|wav|ogg|m4a|aac|flac|opus|webm|jpg|jpeg|png|webp|gif|avif|bmp)$/i, '')
    .replace(/^(\d+)\s*[-_.]+\s*/, '')
    .replace(/[_]+/g, ' ')
    .trim();
}

function parseTrackTitle(filename, fallbackArtist) {
  const base = cleanFileTitle(filename);
  const parts = base.split(/\s+-\s+/);
  if (parts.length >= 2) {
    return {
      title: parts[0].trim(),
      artist: parts.slice(1).join(' - ').trim(),
    };
  }
  return {
    title: base || filename,
    artist: fallbackArtist || 'Coleção Drive',
  };
}

function parseEmbeddedFolderHtml(html) {
  const entries = [];
  const blocks = html.split('<div class="flip-entry"');
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i];
    const idMatch = block.match(/id="entry-([^"]+)"/);
    if (!idMatch) continue;
    const id = idMatch[1];

    const titleMatch = block.match(/<div class="flip-entry-title">([\s\S]*?)<\/div>/);
    const name = titleMatch ? decodeHtmlEntities(titleMatch[1]) : id;

    const isFolder =
      block.includes('/drive/folders/') ||
      block.includes('drive-sprite-folder') ||
      block.includes('aria-label="Folder"');

    const mimeMatch = block.match(/googleusercontent\.com\/\d+\/type\/([^"'\s>]+)/);
    const mimeType = mimeMatch ? decodeURIComponent(mimeMatch[1]) : '';

    entries.push({
      id,
      name,
      isFolder,
      mimeType,
      isPdf: !isFolder && (mimeType.includes('pdf') || PDF_EXT.test(name)),
      isAudio: !isFolder && (mimeType.startsWith('audio/') || AUDIO_EXT.test(name)),
      isImage: !isFolder && (mimeType.startsWith('image/') || IMAGE_EXT.test(name)),
    });
  }
  return entries;
}

async function fetchFolderPublic(folderId) {
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
    },
  });
  if (!res.ok) return [];
  const buffer = await res.arrayBuffer();
  const html = new TextDecoder('utf-8').decode(buffer);
  return parseEmbeddedFolderHtml(html);
}

async function fetchFolderApiKey(folderId, apiKey) {
  const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const fields = encodeURIComponent('files(id,name,mimeType)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=1000&orderBy=name&key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Drive API ${res.status}`);
  const data = await res.json();
  return (data.files || []).map((f) => {
    const name = (f.name || '').normalize('NFC');
    const isFolder = f.mimeType === 'application/vnd.google-apps.folder';
    return {
      id: f.id,
      name,
      isFolder,
      mimeType: f.mimeType || '',
      isPdf: !isFolder && (f.mimeType === 'application/pdf' || PDF_EXT.test(name)),
      isAudio: !isFolder && ((f.mimeType || '').startsWith('audio/') || AUDIO_EXT.test(name)),
      isImage: !isFolder && ((f.mimeType || '').startsWith('image/') || IMAGE_EXT.test(name)),
    };
  });
}

async function listFolder(folderId) {
  const apiKey = typeof process !== 'undefined' ? process.env?.GDRIVE_API_KEY : undefined;
  if (apiKey) {
    try {
      return await fetchFolderApiKey(folderId, apiKey);
    } catch {
      // Fallback to zero-config public embeddedfolderview
    }
  }
  return fetchFolderPublic(folderId);
}

const BOOK_PALETTE = [
  { cover: '#1e3a5f', accent: '#38bdf8' },
  { cover: '#4c1d95', accent: '#c084fc' },
  { cover: '#7c2d12', accent: '#fbbf24' },
  { cover: '#064e3b', accent: '#34d399' },
  { cover: '#831843', accent: '#f472b6' },
  { cover: '#1e293b', accent: '#94a3b8' },
];

const ALBUM_PALETTE = [
  { color: '#ec4899', secondary: '#8b5cf6' },
  { color: '#22d3ee', secondary: '#0284c7' },
  { color: '#f59e0b', secondary: '#ea580c' },
  { color: '#10b981', secondary: '#06b6d4' },
  { color: '#a855f7', secondary: '#ec4899' },
];

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
      },
    });
  }

  try {
    const url = new URL(req.url);
    const rootId = url.searchParams.get('root') || ROOT_FOLDER_ID;

    // Discover subfolders dynamically (with known IDs as instant fallback)
    const rootEntries = await listFolder(rootId);
    const findSub = (targetName, fallbackId) => {
      const found = rootEntries.find(
        (e) =>
          e.isFolder &&
          e.name
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase() === targetName
      );
      return found ? found.id : fallbackId;
    };

    const livrosFolderId = findSub('livros', KNOWN_SUBFOLDERS.livros);
    const musicasFolderId = findSub('musicas', KNOWN_SUBFOLDERS.musicas);
    const roupasFolderId = findSub('roupas', KNOWN_SUBFOLDERS.roupas);

    const [livrosEntries, musicasEntries, roupasEntries] = await Promise.all([
      listFolder(livrosFolderId),
      listFolder(musicasFolderId),
      listFolder(roupasFolderId),
    ]);

    // 1. LIVROS (PDFs + optional matching cover images inside livros/)
    const bookImages = livrosEntries.filter((e) => e.isImage);
    const pdfFiles = livrosEntries.filter((e) => e.isPdf);
    const books = pdfFiles.map((pdf, idx) => {
      const baseTitle = cleanFileTitle(pdf.name);
      const matchingCover = bookImages.find(
        (img) => cleanFileTitle(img.name).toLowerCase() === baseTitle.toLowerCase()
      );
      const colors = BOOK_PALETTE[idx % BOOK_PALETTE.length];
      return {
        id: pdf.id,
        title: baseTitle,
        filename: pdf.name,
        coverUrl: `/api/media?id=${matchingCover ? matchingCover.id : pdf.id}`,
        pdfUrl: `/api/stream?id=${pdf.id}`,
        coverColor: colors.cover,
        accentColor: colors.accent,
        source: 'drive',
      };
    });

    // 2. MUSICAS (Subfolders as Albums + loose MP3s grouped into an album)
    const musicSubfolders = musicasEntries.filter((e) => e.isFolder);
    const looseAudio = musicasEntries.filter((e) => e.isAudio);
    const looseCover = musicasEntries.find((e) => e.isImage);

    const albums = [];

    if (musicSubfolders.length > 0) {
      const folderResults = await Promise.all(
        musicSubfolders.map(async (folder, idx) => {
          const items = await listFolder(folder.id);
          const tracks = items
            .filter((i) => i.isAudio)
            .map((t) => {
              const parsed = parseTrackTitle(t.name, folder.name);
              return {
                id: t.id,
                title: parsed.title,
                artist: parsed.artist,
                streamUrl: `/api/stream?id=${t.id}`,
              };
            });
          const coverImg = items.find((i) => i.isImage);
          const pal = ALBUM_PALETTE[idx % ALBUM_PALETTE.length];
          return {
            id: folder.id,
            title: folder.name,
            artist: `${tracks.length} faixa${tracks.length === 1 ? '' : 's'} · Google Drive`,
            genre: 'Álbum Drive',
            coverUrl: coverImg ? `/api/media?id=${coverImg.id}` : null,
            color: pal.color,
            secondaryColor: pal.secondary,
            bpm: 118 + (idx % 4) * 8,
            tracks,
            source: 'drive',
          };
        })
      );
      folderResults.forEach((a) => {
        if (a.tracks.length > 0) albums.push(a);
      });
    }

    if (looseAudio.length > 0) {
      const pal = ALBUM_PALETTE[albums.length % ALBUM_PALETTE.length];
      albums.push({
        id: musicasFolderId,
        title: 'Músicas do Drive',
        artist: `${looseAudio.length} faixa${looseAudio.length === 1 ? '' : 's'} · Coleção Principal`,
        genre: 'Playlist Drive',
        coverUrl: looseCover ? `/api/media?id=${looseCover.id}` : null,
        color: pal.color,
        secondaryColor: pal.secondary,
        bpm: 124,
        tracks: looseAudio.map((t) => {
          const parsed = parseTrackTitle(t.name, 'Coleção Drive');
          return {
            id: t.id,
            title: parsed.title,
            artist: parsed.artist,
            streamUrl: `/api/stream?id=${t.id}`,
          };
        }),
        source: 'drive',
      });
    }

    // 3. ROUPAS (Real clothing images inside roupas/)
    const clothingImages = roupasEntries.filter((e) => e.isImage);
    const garments = clothingImages.map((img, idx) => {
      const cleanName = cleanFileTitle(img.name);
      const lower = cleanName.toLowerCase();
      const garmentType =
        lower.includes('moletom') || lower.includes('hoodie') || lower.includes('casaco')
          ? 'hoodie'
          : lower.includes('camisa') || lower.includes('camiseta') || lower.includes('tshirt') || lower.includes('polo')
          ? 'tshirt'
          : 'jacket';
      return {
        id: img.id,
        name: cleanName || `Peça 3D #${idx + 1}`,
        tag: 'Foto Real em 3D · Drive',
        price: 'Sob Consulta',
        imageUrl: `/api/media?id=${img.id}`,
        garmentType,
        source: 'drive',
      };
    });

    return new Response(
      JSON.stringify({
        ok: true,
        syncedAt: new Date().toISOString(),
        folders: {
          root: rootId,
          livros: livrosFolderId,
          musicas: musicasFolderId,
          roupas: roupasFolderId,
        },
        books,
        albums,
        garments,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'public, max-age=30, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao sincronizar Google Drive',
        books: [],
        albums: [],
        garments: [],
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  }
}
