export const config = {
  runtime: 'edge',
};

const ROOT_FOLDER_ID = '1sfG-75qIYONXJ44a_BfQeLbONGjSihKa';
const KNOWN_SUBFOLDERS = {
  livros: '1_1gOuPUnsDzlwx9h-nZBbGQEKRxmpbhv',
  manga: '1xPlrWm6-mNTC89j4H-Ovvrvxd75GEfzJ',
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
    .replace(/[_]+/g, ' ')
    .trim();
}

function parseTrackTitle(filename, fallbackArtist) {
  const base = cleanFileTitle(filename).replace(/^(\d+)\s*[-_.]+\s*/, '');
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
      // Fallback to public embeddedfolderview
    }
  }
  return fetchFolderPublic(folderId);
}

const BOOK_PALETTE = [
  { cover: '#1e293b', accent: '#d6b27c' },
  { cover: '#3f1d2b', accent: '#e2b983' },
  { cover: '#1d332c', accent: '#c9a875' },
  { cover: '#2c221b', accent: '#d6b27c' },
  { cover: '#242235', accent: '#d4b07a' },
  { cover: '#1f242c', accent: '#c5a06b' },
];

const ALBUM_PALETTE = [
  { color: '#c9a875', secondary: '#786348' },
  { color: '#a1a1aa', secondary: '#52525b' },
  { color: '#b48a5a', secondary: '#6b4f31' },
  { color: '#8c9aa8', secondary: '#475569' },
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

    const mangaFolderId = findSub('manga', KNOWN_SUBFOLDERS.manga);
    const livrosFolderId = findSub('livros', KNOWN_SUBFOLDERS.livros);
    const musicasFolderId = findSub('musicas', KNOWN_SUBFOLDERS.musicas);
    const roupasFolderId = findSub('roupas', KNOWN_SUBFOLDERS.roupas);

    const [mangaEntries, livrosEntries, musicasEntries, roupasEntries] = await Promise.all([
      listFolder(mangaFolderId),
      listFolder(livrosFolderId),
      listFolder(musicasFolderId),
      listFolder(roupasFolderId),
    ]);

    // 1. MANGÁS (scans Mangá/<SeriesFolder>/*.pdf + loose PDFs in Mangá/ + optional PDFs in livros/)
    const mangaSeries = [];
    const books = [];

    // Series subfolders inside Mangá/
    const seriesFolders = mangaEntries.filter((e) => e.isFolder);
    if (seriesFolders.length > 0) {
      const seriesResults = await Promise.all(
        seriesFolders.map(async (folder) => {
          const items = await listFolder(folder.id);
          const imgs = items.filter((i) => i.isImage);
          const pdfs = items.filter((i) => i.isPdf);
          // Also check 1 level deeper in case a series has chapter image subfolders
          const subFolders = items.filter((i) => i.isFolder);

          const chapters = pdfs.map((pdf, idx) => {
            const baseTitle = cleanFileTitle(pdf.name);
            const matchImg = imgs.find(
              (im) => cleanFileTitle(im.name).toLowerCase() === baseTitle.toLowerCase()
            );
            const pal = BOOK_PALETTE[idx % BOOK_PALETTE.length];
            return {
              id: pdf.id,
              title: baseTitle,
              seriesName: folder.name,
              filename: pdf.name,
              coverUrl: `/api/media?id=${matchImg ? matchImg.id : pdf.id}`,
              pdfUrl: `/api/stream?id=${pdf.id}`,
              coverColor: pal.cover,
              accentColor: pal.accent,
              kind: 'manga',
              source: 'drive',
            };
          });

          // Support chapter subfolders containing loose JPG/PNG pages
          if (subFolders.length > 0) {
            const subResults = await Promise.all(
              subFolders.map(async (sf, sIdx) => {
                const subItems = await listFolder(sf.id);
                const subImgs = subItems.filter((i) => i.isImage);
                const subPdfs = subItems.filter((i) => i.isPdf);
                const out = [];
                subPdfs.forEach((pdf, pIdx) => {
                  const pal = BOOK_PALETTE[(sIdx + pIdx) % BOOK_PALETTE.length];
                  out.push({
                    id: pdf.id,
                    title: cleanFileTitle(pdf.name),
                    seriesName: `${folder.name} · ${sf.name}`,
                    filename: pdf.name,
                    coverUrl: `/api/media?id=${pdf.id}`,
                    pdfUrl: `/api/stream?id=${pdf.id}`,
                    coverColor: pal.cover,
                    accentColor: pal.accent,
                    kind: 'manga',
                    source: 'drive',
                  });
                });
                if (subImgs.length > 0 && subPdfs.length === 0) {
                  const pal = BOOK_PALETTE[sIdx % BOOK_PALETTE.length];
                  out.push({
                    id: sf.id,
                    title: sf.name,
                    seriesName: folder.name,
                    coverUrl: `/api/media?id=${subImgs[0].id}`,
                    imagePages: subImgs.map((im) => `/api/media?id=${im.id}`),
                    coverColor: pal.cover,
                    accentColor: pal.accent,
                    kind: 'manga',
                    source: 'drive',
                  });
                }
                return out;
              })
            );
            subResults.forEach((arr) => chapters.push(...arr));
          }

          return {
            id: folder.id,
            name: folder.name,
            coverUrl: chapters[0]?.coverUrl || (imgs[0] ? `/api/media?id=${imgs[0].id}` : null),
            chapters,
          };
        })
      );

      seriesResults.forEach((s) => {
        if (s.chapters.length > 0) {
          mangaSeries.push(s);
          books.push(...s.chapters);
        }
      });
    }

    // Loose PDFs directly inside Mangá/
    mangaEntries
      .filter((e) => e.isPdf)
      .forEach((pdf, idx) => {
        const pal = BOOK_PALETTE[idx % BOOK_PALETTE.length];
        books.push({
          id: pdf.id,
          title: cleanFileTitle(pdf.name),
          seriesName: 'Mangá',
          filename: pdf.name,
          coverUrl: `/api/media?id=${pdf.id}`,
          pdfUrl: `/api/stream?id=${pdf.id}`,
          coverColor: pal.cover,
          accentColor: pal.accent,
          kind: 'manga',
          source: 'drive',
        });
      });

    // Also include PDFs uploaded in livros/
    const bookImages = livrosEntries.filter((e) => e.isImage);
    livrosEntries
      .filter((e) => e.isPdf)
      .forEach((pdf, idx) => {
        const baseTitle = cleanFileTitle(pdf.name);
        const matchingCover = bookImages.find(
          (img) => cleanFileTitle(img.name).toLowerCase() === baseTitle.toLowerCase()
        );
        const pal = BOOK_PALETTE[(books.length + idx) % BOOK_PALETTE.length];
        books.push({
          id: pdf.id,
          title: baseTitle,
          seriesName: 'Biblioteca',
          filename: pdf.name,
          coverUrl: `/api/media?id=${matchingCover ? matchingCover.id : pdf.id}`,
          pdfUrl: `/api/stream?id=${pdf.id}`,
          coverColor: pal.cover,
          accentColor: pal.accent,
          kind: 'manga',
          source: 'drive',
        });
      });

    // 2. MUSICAS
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

    // 3. ROUPAS
    const garments = roupasEntries
      .filter((e) => e.isImage)
      .map((img, idx) => {
        const cleanName = cleanFileTitle(img.name);
        const lower = cleanName.toLowerCase();
        const garmentType =
          lower.includes('moletom') || lower.includes('hoodie') || lower.includes('casaco')
            ? 'hoodie'
            : lower.includes('camisa') || lower.includes('camiseta') || lower.includes('tshirt')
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
          manga: mangaFolderId,
          livros: livrosFolderId,
          musicas: musicasFolderId,
          roupas: roupasFolderId,
        },
        mangaSeries,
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
        mangaSeries: [],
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
