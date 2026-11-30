import { createHash, randomUUID } from 'node:crypto';
import { get, list, put, BlobPreconditionFailedError } from '@vercel/blob';

const prefix = 'customer-reviews/v1/';
export function validateReview(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (name.length < 2 || name.length > 80 || text.length < 10 || text.length > 1000 || !Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5 || body.consent !== true || body.website) return null;
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(name + text)) return null;
  return { name, text, rating: body.rating };
}

export function createReviewHandler(storage = { get, list, put }) {
const { get, list, put } = storage;
return async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET', 'POST'].includes(req.method)) { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Method not allowed.' }); }
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) return res.status(503).json({ error: 'Shared reviews aren’t connected yet. Please try again later.' });
  try {
    if (req.method === 'GET') {
      // Inverted timestamps keep the newest reviews first in Blob's pathname ordering.
      const requestedCursor = typeof req.query?.cursor === 'string' && req.query.cursor.length < 2000 ? req.query.cursor : undefined;
      const result = await list({ prefix, cursor: requestedCursor, limit: 100, abortSignal: AbortSignal.timeout(12000) });
      const reviews = [];
      for (let offset = 0; offset < result.blobs.length; offset += 10) {
        const batch = await Promise.all(result.blobs.slice(offset, offset + 10).map(async (blob) => {
          const value = await get(blob.pathname, { access: 'private', abortSignal: AbortSignal.timeout(12000) });
          if (!value?.stream) return null;
          const review = await new Response(value.stream).json();
          if (!validateReview({ ...review, consent: true }) || typeof review.id !== 'string' || typeof review.createdAt !== 'string') return null;
          return { id: review.id, name: review.name, text: review.text, rating: review.rating, createdAt: review.createdAt, source: 'website' };
        }));
        reviews.push(...batch.filter(Boolean));
      }
      reviews.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return res.status(200).json({ reviews, cursor: result.cursor, hasMore: result.hasMore });
    }
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host) return res.status(403).json({ error: 'Please submit reviews from this website.' });
    if (!String(req.headers['content-type'] || '').includes('application/json')) return res.status(415).json({ error: 'Please send a JSON review.' });
    if (Number(req.headers['content-length'] || 0) > 8000) return res.status(413).json({ error: 'Your review is too long.' });
    let body;
    try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { return res.status(400).json({ error: 'The review could not be read.' }); }
    const valid = validateReview(body);
    if (!valid) return res.status(400).json({ error: 'Add a name, a 1–5 star rating, a review of 10–1,000 characters and your publishing consent.' });
    const ip = String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    // Store a one-way hash, never a raw IP address. One submission per 10-minute window.
    const digest = createHash('sha256').update(`${process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID}:${ip}`).digest('hex');
    try {
      await put(`review-limits/${Math.floor(Date.now() / 600000)}/${digest}.json`, '{}', { access: 'private', allowOverwrite: false, addRandomSuffix: false, ttlDays: 1, abortSignal: AbortSignal.timeout(12000) });
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError || /already exists|overwrite/i.test(error.message)) { res.setHeader('Retry-After', '600'); return res.status(429).json({ error: 'Please wait 10 minutes before posting another review.' }); }
      throw error;
    }
    const review = { id: randomUUID(), ...valid, createdAt: new Date().toISOString(), source: 'website' };
    const order = String(9999999999999 - Date.now()).padStart(13, '0');
    await put(`${prefix}${order}-${review.id}.json`, JSON.stringify(review), { access: 'private', contentType: 'application/json', addRandomSuffix: false, abortSignal: AbortSignal.timeout(12000) });
    return res.status(201).json({ review });
  } catch {
    return res.status(503).json({ error: 'Reviews are temporarily unavailable. Please try again shortly.' });
  }
};
}
export default createReviewHandler();
