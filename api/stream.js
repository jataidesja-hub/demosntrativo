export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Range, Content-Type, Accept',
      },
    });
  }

  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return new Response('Missing or invalid file ID', { status: 400 });
  }

  const driveUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;

  const requestHeaders = new Headers();
  const range = req.headers.get('range');
  if (range) requestHeaders.set('Range', range);
  requestHeaders.set(
    'User-Agent',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
  );

  const upstream = await fetch(driveUrl, {
    method: req.method === 'HEAD' ? 'HEAD' : 'GET',
    headers: requestHeaders,
    redirect: 'follow',
  });

  const responseHeaders = new Headers();
  responseHeaders.set('Access-Control-Allow-Origin', '*');
  responseHeaders.set('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
  responseHeaders.set('Cross-Origin-Resource-Policy', 'cross-origin');
  responseHeaders.set('Accept-Ranges', upstream.headers.get('accept-ranges') || 'bytes');
  responseHeaders.set(
    'Content-Type',
    upstream.headers.get('content-type') || 'application/octet-stream'
  );

  const contentLength = upstream.headers.get('content-length');
  if (contentLength) responseHeaders.set('Content-Length', contentLength);

  const contentRange = upstream.headers.get('content-range');
  if (contentRange) responseHeaders.set('Content-Range', contentRange);

  responseHeaders.set('Content-Disposition', 'inline');
  responseHeaders.set('Cache-Control', 'public, max-age=86400, s-maxage=86400');

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}
