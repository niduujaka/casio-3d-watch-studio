import { createClient } from '@supabase/supabase-js';
import { CASIO_CATALOG } from './data/casio40.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const isSupabaseMode = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = isSupabaseMode
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

function slugify(str) {
  return (
    String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `watch-${Date.now()}`
  );
}

function mergeWatchPayload(body, existing = null, currentList = []) {
  const sku = String(body.sku || existing?.sku || 'CASIO-CUSTOM').trim().toUpperCase();
  const id = existing ? existing.id : slugify(body.id || sku);
  const maxRank = currentList.reduce((m, w) => Math.max(m, Number(w.rank) || 0), 0);
  const nextRank =
    body.rank !== undefined && body.rank !== ''
      ? Number(body.rank)
      : existing
      ? existing.rank
      : maxRank + 1;

  const base = existing
    ? { ...existing }
    : {
        tags: ['CASIO', 'Custom'],
        archetype: 'octagon_digital',
        dims: '38.6 × 36.3 × 9.6 mm',
        wr: 'Water Resistant',
        battery: '7 Years · CR2016',
        module: 'QUARTZ DIGITAL · CUSTOM',
        caseColor: '#d0d0d0',
        caseMetal: 0.9,
        caseRough: 0.16,
        dialColor: '#12151a',
        accentColor: '#38bdf8',
        handColor: '#f2f2f2',
        strap: 'steel',
        strapColor: '#c4c4c4',
        strapStyle: 'vintage_folded',
        lcdMode: 'positive',
        ledColor: '#4ade80',
        image: '',
        url: 'https://shopcasio.fjbl.co.id/',
      };

  if (!existing && body.baseModelId) {
    const tpl =
      currentList.find((w) => w.id === body.baseModelId) ||
      CASIO_CATALOG.find((w) => w.id === body.baseModelId);
    if (tpl) {
      Object.assign(base, {
        archetype: tpl.archetype,
        category: tpl.category,
        dims: tpl.dims,
        wr: tpl.wr,
        battery: tpl.battery,
        module: tpl.module,
        caseColor: tpl.caseColor,
        caseMetal: tpl.caseMetal,
        caseRough: tpl.caseRough,
        dialColor: tpl.dialColor,
        accentColor: tpl.accentColor,
        handColor: tpl.handColor,
        strap: tpl.strap,
        strapColor: tpl.strapColor,
        strapStyle: tpl.strapStyle,
        lcdMode: tpl.lcdMode,
        lcdLayout: tpl.lcdLayout,
        ledColor: tpl.ledColor,
        bezelStyle: tpl.bezelStyle,
        numerals: tpl.numerals,
        date: tpl.date,
        dayDate3: tpl.dayDate3,
        dayArc: tpl.dayArc,
        twoHandsOnly: tpl.twoHandsOnly,
        automaticSweep: tpl.automaticSweep,
        bezelTopText: tpl.bezelTopText,
        bezelBotText: tpl.bezelBotText,
        image: tpl.image,
      });
    }
  }

  return {
    ...base,
    id,
    rank: Number.isFinite(nextRank) ? nextRank : 1,
    sku,
    series: String(body.series ?? base.series ?? sku.split('-')[0] ?? 'CASIO').trim(),
    name: String(body.name ?? base.name ?? sku).trim(),
    category: String(body.category ?? base.category ?? 'Digital').trim(),
    price: Math.max(0, Number(body.price ?? base.price ?? 0) || 0),
    comparePrice: body.comparePrice ? Number(body.comparePrice) : null,
    available: body.available !== undefined ? Boolean(body.available) : Boolean(base.available ?? true),
    subtitle: String(body.subtitle ?? base.subtitle ?? '').trim(),
    dims: String(body.dims ?? base.dims ?? '').trim(),
    wr: String(body.wr ?? base.wr ?? 'Water Resistant').trim(),
    battery: String(body.battery ?? base.battery ?? '').trim(),
    module: String(body.module ?? base.module ?? '').trim(),
    caseColor: String(body.caseColor ?? base.caseColor ?? '#d0d0d0').trim(),
    dialColor: String(body.dialColor ?? base.dialColor ?? '#12151a').trim(),
    strapColor: String(body.strapColor ?? base.strapColor ?? '#c4c4c4').trim(),
    accentColor: String(body.accentColor ?? base.accentColor ?? '#38bdf8').trim(),
    handColor: String(body.handColor ?? base.handColor ?? '#f2f2f2').trim(),
    lcdMode: String(body.lcdMode ?? base.lcdMode ?? 'positive').trim(),
    image: String(body.image ?? base.image ?? '').trim(),
    url: String(body.url ?? base.url ?? 'https://shopcasio.fjbl.co.id/').trim(),
    baseModelId: body.baseModelId !== undefined ? (body.baseModelId || null) : (base.baseModelId || null),
    glbUrl: body.glbUrl !== undefined ? (body.glbUrl || null) : (base.glbUrl || null),
    customColors: body.customColors !== undefined ? Boolean(body.customColors) : Boolean(base.customColors),
  };
}

// --- AUTH (Supabase Admin Auth; local mode is always unlocked for localhost dev) ---
export async function getAdminUser() {
  if (!isSupabaseMode) return { email: 'local-admin@localhost', local: true };
  const { data } = await supabase.auth.getUser();
  return data?.user || null;
}

export function onAdminAuthChange(callback) {
  if (!isSupabaseMode) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user || null);
  });
  return () => data.subscription.unsubscribe();
}

export async function signInAdmin(email, password) {
  if (!isSupabaseMode) return { email: 'local-admin@localhost', local: true };
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data.user;
}

export async function signOutAdmin() {
  if (!isSupabaseMode) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

// --- LOCAL REST HELPER ---
async function localReq(url, opts = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request gagal (${res.status})`);
  }
  return data;
}

async function listSupabaseWatches() {
  const { data, error } = await supabase
    .from('watches')
    .select('id, rank, data')
    .order('rank', { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []).map((r) => ({ ...r.data, id: r.id, rank: r.rank }));
}

// --- CRUD API (AUTO-ROUTES BETWEEN SUPABASE & LOCAL SQLITE) ---
export async function fetchWatches() {
  if (isSupabaseMode) {
    try {
      const list = await listSupabaseWatches();
      if (list.length === 0) {
        return { watches: [...CASIO_CATALOG], online: true, mode: 'supabase', needsSeed: true };
      }
      return { watches: list, online: true, mode: 'supabase', needsSeed: false };
    } catch (err) {
      console.warn('[Supabase] Fallback ke katalog statis:', err.message);
      return { watches: [...CASIO_CATALOG], online: false, mode: 'static', needsSeed: false };
    }
  }

  try {
    const data = await localReq('/api/watches');
    return { watches: data.watches || [], online: true, mode: 'sqlite', needsSeed: false };
  } catch (err) {
    console.warn('[Local API] Backend lokal tidak aktif, fallback ke katalog statis:', err.message);
    return { watches: [...CASIO_CATALOG], online: false, mode: 'static', needsSeed: false };
  }
}

export async function createWatch(payload, currentList = []) {
  if (isSupabaseMode) {
    const item = mergeWatchPayload(payload, null, currentList);
    if (currentList.some((w) => w.id === item.id)) {
      item.id = `${item.id}-${Date.now().toString().slice(-4)}`;
    }
    const { error } = await supabase
      .from('watches')
      .insert({ id: item.id, rank: item.rank, data: item });
    if (error) throw new Error(error.message);
    const watches = await listSupabaseWatches();
    return { ok: true, watch: item, watches };
  }

  return localReq('/api/watches', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateWatch(id, payload, existing = null, currentList = []) {
  if (isSupabaseMode) {
    const updated = mergeWatchPayload(payload, existing, currentList);
    const { error } = await supabase
      .from('watches')
      .upsert({
        id,
        rank: updated.rank,
        data: updated,
        updated_at: new Date().toISOString(),
      });
    if (error) throw new Error(error.message);
    const watches = await listSupabaseWatches();
    return { ok: true, watch: updated, watches };
  }

  return localReq(`/api/watches/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteWatch(id) {
  if (isSupabaseMode) {
    const { error } = await supabase.from('watches').delete().eq('id', id);
    if (error) throw new Error(error.message);
    const watches = await listSupabaseWatches();
    return { ok: true, deletedId: id, watches };
  }

  return localReq(`/api/watches/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function resetWatches() {
  if (isSupabaseMode) {
    // Delete existing rows then seed official 40 Casio watches
    const { error: delErr } = await supabase.from('watches').delete().neq('id', '__never__');
    if (delErr) throw new Error(delErr.message);
    const rows = CASIO_CATALOG.map((w) => ({ id: w.id, rank: w.rank, data: w }));
    const { error: insErr } = await supabase.from('watches').upsert(rows);
    if (insErr) throw new Error(insErr.message);
    const watches = await listSupabaseWatches();
    return { ok: true, watches };
  }

  return localReq('/api/watches/reset', { method: 'POST' });
}

export async function uploadAssetFile(kind, file) {
  if (isSupabaseMode) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const base = slugify(file.name.replace(/\.[^.]+$/, ''));
    const folder = kind === 'model' ? 'models' : 'images';
    const filePath = `${folder}/${base}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from('watch-assets')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: kind === 'model' ? 'model/gltf-binary' : file.type || 'image/jpeg',
      });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from('watch-assets').getPublicUrl(filePath);
    return { url: data.publicUrl, sizeKB: +(file.size / 1024).toFixed(1) };
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = await localReq('/api/upload', {
          method: 'POST',
          body: JSON.stringify({
            kind,
            filename: file.name,
            dataBase64: reader.result,
          }),
        });
        resolve(data);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}
