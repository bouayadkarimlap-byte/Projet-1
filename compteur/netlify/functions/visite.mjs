// Compteur anonyme : date de départ, total et nombre par ville/pays. Aucune adresse IP ni identifiant.
import { getStore } from '@netlify/blobs';
const SITE = 'https://bouayadkarimlap-byte.github.io';
const H = { 'Access-Control-Allow-Origin': SITE, Vary: 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Cache-Control': 'no-store' };
const rep = (o, status = 200) => Response.json(o, { status, headers: H });
const bilan = s => ({ depuis: s.depuis, total: s.total, lieux: Object.entries(s.lieux).map(([k, n]) => { const [pays, ville] = k.split('|'); return { pays, ville, n }; }).sort((a, b) => b.n - a.n).slice(0, 30) });
const vide = () => ({ depuis: new Date().toISOString().slice(0, 10), total: 0, lieux: {} });
export async function traiter(req, context, st) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
  if (req.method !== 'GET' && req.method !== 'POST') return rep({ erreur: 'méthode' }, 405);
  if (req.method === 'GET') return rep(bilan((await st.get('stats', { type: 'json' })) || vide()));
  if (req.headers.get('origin') !== SITE) return rep({ erreur: 'origine' }, 403);
  const pays = context.geo?.country?.code || '??', ville = String(context.geo?.city || '').replaceAll('|', '').slice(0, 60);
  for (let i = 0; i < 8; i++) {
    const r = await st.getWithMetadata('stats', { type: 'json' }), s = r?.data || vide();
    let k = `${pays}|${ville}`;
    if (!(k in s.lieux) && Object.keys(s.lieux).length >= 2000) k = `${pays}|`;
    s.total++; s.lieux[k] = (s.lieux[k] || 0) + 1;
    const w = await st.setJSON('stats', s, r ? { onlyIfMatch: r.etag } : { onlyIfNew: true });
    if (w.modified) return rep(bilan(s));
    await new Promise(f => setTimeout(f, 20 + Math.random() * 120));
  }
  return rep({ erreur: 'occupé' }, 503);
}
export default (req, context) => traiter(req, context, getStore({ name: 'visites', consistency: 'strong' }));
export const config = { path: '/api/visite' };
