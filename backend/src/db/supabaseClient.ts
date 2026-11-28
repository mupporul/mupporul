import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { Temple, TempleSubmission, UserProfile, Deity, SolutionTag, NaamaVilakkamEntry } from '../types.js';
import { normalizeTempleVideoUrls } from '../utils/videoUrls.js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    })
  : null;

if (isSupabaseConfigured) {
  console.log('[Supabase] Initialized cloud PostgreSQL database client with URL:', supabaseUrl);
} else {
  console.log('[Supabase] No SUPABASE_URL / SUPABASE_KEY set; using fast local JSON database.');
}

// ==========================================
// SUPABASE DATABASE ADAPTER METHODS
// ==========================================

export async function fetchTempleSolutionTagsMapFromSupabase(): Promise<{
  available: boolean;
  hasRows: boolean;
  map: Map<string, string[]>;
}> {
  const map = new Map<string, string[]>();
  if (!supabase) return { available: false, hasRows: false, map };

  try {
    const { data, error } = await supabase
      .from('temple_solution_tags')
      .select('temple_id, tag_id');

    if (error || !Array.isArray(data)) {
      return { available: false, hasRows: false, map };
    }

    for (const row of data as any[]) {
      if (!row?.temple_id || !row?.tag_id) continue;
      const existing = map.get(row.temple_id) || [];
      if (!existing.includes(row.tag_id)) {
        existing.push(row.tag_id);
        map.set(row.temple_id, existing);
      }
    }

    return { available: true, hasRows: data.length > 0, map };
  } catch {
    return { available: false, hasRows: false, map };
  }
}

export async function syncTempleSolutionTagsInSupabase(templeId: string, tagIds: string[]): Promise<boolean> {
  if (!supabase || !templeId) return false;
  const cleanTagIds = Array.from(new Set((tagIds || []).filter(id => typeof id === 'string' && id.trim())));

  try {
    const { error: delError } = await supabase
      .from('temple_solution_tags')
      .delete()
      .eq('temple_id', templeId);

    if (delError) {
      // Table may not exist yet prior to running migration SQL
      return false;
    }

    if (cleanTagIds.length === 0) {
      return true;
    }

    const rows = cleanTagIds.map(tagId => ({
      temple_id: templeId,
      tag_id: tagId,
    }));

    const { error: insError } = await supabase
      .from('temple_solution_tags')
      .upsert(rows, { onConflict: 'temple_id,tag_id' });

    if (insError) {
      console.warn('[Supabase] Could not sync temple_solution_tags rows:', insError.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function queryTemplesBySolutionTagsFromSupabase(
  tagIds: string[],
  mode: 'any' | 'all' = 'any'
): Promise<{
  available: boolean;
  matches: { templeId: string; matchedTagIds: string[] }[];
}> {
  const cleanTagIds = Array.from(new Set((tagIds || []).filter(id => typeof id === 'string' && id.trim())));
  if (!supabase || cleanTagIds.length === 0) {
    return { available: false, matches: [] };
  }

  try {
    const { data, error } = await supabase
      .from('temple_solution_tags')
      .select('temple_id, tag_id')
      .in('tag_id', cleanTagIds);

    if (error || !Array.isArray(data)) {
      return { available: false, matches: [] };
    }

    const byTemple = new Map<string, string[]>();
    for (const row of data as any[]) {
      if (!row?.temple_id || !row?.tag_id) continue;
      const list = byTemple.get(row.temple_id) || [];
      if (!list.includes(row.tag_id)) {
        list.push(row.tag_id);
        byTemple.set(row.temple_id, list);
      }
    }

    const matches: { templeId: string; matchedTagIds: string[] }[] = [];
    for (const [templeId, matchedTagIds] of byTemple.entries()) {
      const orderedMatched = cleanTagIds.filter(id => matchedTagIds.includes(id));
      if (mode === 'all' && orderedMatched.length < cleanTagIds.length) continue;
      matches.push({ templeId, matchedTagIds: orderedMatched });
    }

    matches.sort((a, b) => b.matchedTagIds.length - a.matchedTagIds.length);
    return { available: true, matches };
  } catch {
    return { available: false, matches: [] };
  }
}

export async function fetchTemplesFromSupabase(): Promise<Temple[]> {
  if (!supabase) return [];
  const [{ data, error }, junction] = await Promise.all([
    supabase
      .from('temples')
      .select('*')
      .order('created_at', { ascending: false }),
    fetchTempleSolutionTagsMapFromSupabase(),
  ]);

  if (error) {
    console.error('[Supabase] Error fetching temples:', error.message);
    throw error;
  }

  return (data || []).map((row: any) => {
    const rawSubmittedBy = row.submitted_by && typeof row.submitted_by === 'object' ? row.submitted_by : undefined;
    const jpFlag =
      row.jothidar_paarvai !== undefined
        ? Boolean(row.jothidar_paarvai)
        : Boolean(rawSubmittedBy?.jothidarPaarvai);
    const jpNotes =
      row.jothidar_paarvai_notes !== undefined
        ? (row.jothidar_paarvai_notes || '')
        : (rawSubmittedBy?.jothidarPaarvaiNotes || '');
    // Read problem/solution tags strictly from parent-child temple_solution_tags table
    const solutionTags = junction.available ? junction.map.get(row.id) || [] : [];

    const cleanSubmittedBy = rawSubmittedBy
      ? {
          id: rawSubmittedBy.id || 'user-admin',
          name: rawSubmittedBy.name || 'Admin Murugan',
          role: rawSubmittedBy.role || 'admin',
        }
      : undefined;

    const normalizedVideos = normalizeTempleVideoUrls(row.video_urls, row.video_url);

    return {
      id: row.id,
      name: row.name,
      location: row.location,
      state: row.state,
      planets: row.planets || [],
      deity: row.deity,
      significance: row.significance,
      remedies: [],
      solutionTags,
      imageUrl: row.image_url,
      videoUrl: normalizedVideos[0] || '',
      videoUrls: normalizedVideos,
      timings: row.timings || '',
      history: row.history || '',
      poojaDetails: row.pooja_details || '',
      contactNumber: row.contact_number || '',
      jothidarPaarvai: jpFlag,
      jothidarPaarvaiNotes: jpNotes,
      submittedBy: cleanSubmittedBy,
      viewsCount: row.views_count || 0,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  });
}

export function buildSupabaseTempleRow(temple: Temple) {
  const baseSubmittedBy = temple.submittedBy
    ? {
        id: temple.submittedBy.id,
        name: temple.submittedBy.name,
        role: temple.submittedBy.role,
      }
    : {
        id: 'user-admin',
        name: 'Admin Murugan',
        role: 'admin',
      };

  const hasJp = Boolean(temple.jothidarPaarvai || (temple.jothidarPaarvaiNotes && temple.jothidarPaarvaiNotes.trim()));
  const normalizedVideos = normalizeTempleVideoUrls(temple.videoUrls, temple.videoUrl);

  return {
    id: temple.id,
    name: temple.name || 'Sacred Temple',
    location: temple.location || '',
    state: temple.state || 'Tamil Nadu',
    planets: Array.isArray(temple.planets) ? temple.planets : [],
    deity: temple.deity || 'shivan',
    significance: temple.significance || '',
    image_url: temple.imageUrl || '',
    video_url: normalizedVideos[0] || '',
    video_urls: normalizedVideos,
    timings: temple.timings || '',
    history: temple.history || '',
    pooja_details: temple.poojaDetails || '',
    contact_number: temple.contactNumber || '',
    submitted_by: {
      ...baseSubmittedBy,
      jothidarPaarvai: hasJp,
      jothidarPaarvaiNotes: hasJp ? (temple.jothidarPaarvaiNotes || '') : '',
    },
    views_count: temple.viewsCount || 0,
    created_at: temple.createdAt || new Date().toISOString(),
    updated_at: temple.updatedAt || new Date().toISOString(),
  };
}

export function buildSupabaseTempleUpdateRow(updates: Partial<Temple>, currentTemple?: Temple): Record<string, any> {
  const row: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  if (updates.name !== undefined) row.name = updates.name;
  if (updates.location !== undefined) row.location = updates.location;
  if (updates.state !== undefined) row.state = updates.state;
  if (updates.planets !== undefined) row.planets = updates.planets;
  if (updates.deity !== undefined) row.deity = updates.deity;
  if (updates.significance !== undefined) row.significance = updates.significance;
  if (updates.imageUrl !== undefined) row.image_url = updates.imageUrl;
  if (updates.videoUrls !== undefined || updates.videoUrl !== undefined) {
    const normalizedVideos = normalizeTempleVideoUrls(updates.videoUrls, updates.videoUrl);
    row.video_url = normalizedVideos[0] || '';
    row.video_urls = normalizedVideos;
  }
  if (updates.timings !== undefined) row.timings = updates.timings;
  if (updates.history !== undefined) row.history = updates.history;
  if (updates.poojaDetails !== undefined) row.pooja_details = updates.poojaDetails;
  if (updates.contactNumber !== undefined) row.contact_number = updates.contactNumber;
  if (updates.viewsCount !== undefined) row.views_count = updates.viewsCount;

  if (
    updates.jothidarPaarvai !== undefined ||
    updates.jothidarPaarvaiNotes !== undefined ||
    updates.submittedBy !== undefined
  ) {
    const mergedSubmittedBy = updates.submittedBy || currentTemple?.submittedBy || {
      id: 'user-admin',
      name: 'Admin Murugan',
      role: 'admin',
    };
    const nextJp =
      updates.jothidarPaarvai !== undefined
        ? Boolean(updates.jothidarPaarvai)
        : Boolean(currentTemple?.jothidarPaarvai);
    const nextNotes =
      updates.jothidarPaarvaiNotes !== undefined
        ? updates.jothidarPaarvaiNotes
        : (currentTemple?.jothidarPaarvaiNotes || '');

    row.submitted_by = {
      id: mergedSubmittedBy.id,
      name: mergedSubmittedBy.name,
      role: mergedSubmittedBy.role,
      jothidarPaarvai: nextJp,
      jothidarPaarvaiNotes: nextJp ? (nextNotes || '') : '',
    };
  }

  return row;
}

export async function insertTempleToSupabase(temple: Temple): Promise<Temple> {
  if (!supabase) throw new Error('Supabase not configured');
  const row = buildSupabaseTempleRow(temple);

  let { error } = await supabase.from('temples').upsert(row);
  if (error && error.message?.includes('video_urls')) {
    const { video_urls: _omit, ...fallbackRow } = row;
    const retry = await supabase.from('temples').upsert(fallbackRow);
    error = retry.error;
  }
  if (error) {
    console.error('[Supabase] Error inserting/upserting temple:', error.message);
    throw error;
  }

  await syncTempleSolutionTagsInSupabase(temple.id, temple.solutionTags || []);
  return temple;
}

export async function updateTempleInSupabase(
  id: string,
  updates: Partial<Temple>,
  currentTemple?: Temple
): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const row = buildSupabaseTempleUpdateRow(updates, currentTemple);

  let { error } = await supabase.from('temples').update(row).eq('id', id);
  if (error && error.message?.includes('video_urls')) {
    const { video_urls: _omit, ...fallbackRow } = row;
    const retry = await supabase.from('temples').update(fallbackRow).eq('id', id);
    error = retry.error;
  }
  if (error) {
    console.error('[Supabase] Error updating temple:', error.message);
    throw error;
  }

  if (updates.solutionTags !== undefined) {
    await syncTempleSolutionTagsInSupabase(id, updates.solutionTags);
  }
}

export async function deleteTempleFromSupabase(id: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('temples').delete().eq('id', id);
  if (error) {
    console.error('[Supabase] Error deleting temple:', error.message);
    throw error;
  }
  return true;
}

export async function clearAllTemplesFromSupabase(): Promise<boolean> {
  if (!supabase) return false;
  // Delete all rows where id is not empty
  const { error } = await supabase.from('temples').delete().neq('id', '');
  if (error) {
    console.error('[Supabase] Error clearing all temples:', error.message);
    throw error;
  }
  return true;
}

export async function fetchUsersFromSupabase(): Promise<UserProfile[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('users').select('*');
  if (error) {
    console.error('[Supabase] Error fetching users:', error.message);
    return [];
  }
  return (data || []).map((u: any) => ({
    id: u.id,
    name: u.name,
    username: u.username,
    password: u.password,
    email: u.email || '',
    role: u.role,
    avatarText: u.avatar_text || 'U',
    avatarColor: u.avatar_color || '#3182ce',
    contributionsCount: u.contributions_count || 0,
    approvedCount: u.approved_count || 0,
    createdAt: u.created_at,
  }));
}

export async function insertUserToSupabase(user: UserProfile): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('users').insert([{
    id: user.id,
    name: user.name,
    username: user.username,
    password: user.password,
    email: user.email || '',
    role: user.role,
    avatar_text: user.avatarText,
    avatar_color: user.avatarColor,
    contributions_count: user.contributionsCount || 0,
    approved_count: user.approvedCount || 0,
    created_at: new Date().toISOString(),
  }]);
  if (error) {
    console.error('[Supabase] Error inserting user:', error.message);
    throw error;
  }
}

export async function updateUserPasswordInSupabase(userId: string, newPass: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('users').update({ password: newPass }).eq('id', userId);
  return !error;
}

export async function updateUserRoleInSupabase(userId: string, role: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase
    .from('users')
    .update({ role })
    .eq('id', userId);
  if (error) {
    console.error('[Supabase] Error updating user role:', error.message);
    throw error;
  }
  return true;
}

export async function deleteUserFromSupabase(userId: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('users').delete().eq('id', userId);
  return !error;
}

// ==========================================
// DEITIES METHODS
// ==========================================

export async function fetchDeitiesFromSupabase(): Promise<Deity[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('deities')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('[Supabase] Could not fetch deities:', error.message);
      return [];
    }

    return (data || []).map((row: any) => ({
      id: row.id,
      nameTamil: row.name_tamil,
      nameEnglish: row.name_english,
    }));
  } catch (err) {
    console.warn('[Supabase] Exception fetching deities:', err);
    return [];
  }
}

export async function insertDeityToSupabase(deity: Deity): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('deities').upsert({
      id: deity.id,
      name_tamil: deity.nameTamil,
      name_english: deity.nameEnglish,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function updateDeityInSupabase(id: string, updates: Partial<Deity>): Promise<boolean> {
  if (!supabase) return false;
  try {
    const payload: any = {};
    if (updates.nameTamil) payload.name_tamil = updates.nameTamil;
    if (updates.nameEnglish) payload.name_english = updates.nameEnglish;
    const { error } = await supabase.from('deities').update(payload).eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

export async function deleteDeityFromSupabase(id: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('deities').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

export async function fetchSolutionTagsFromSupabase(): Promise<SolutionTag[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('solution_tags')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('[Supabase] Could not fetch solution_tags:', error.message);
      return [];
    }

    return (data || []).map((row: any) => ({
      id: row.id,
      nameTamil: row.name_tamil,
      nameEnglish: row.name_english || '',
    }));
  } catch (err) {
    console.warn('[Supabase] Exception fetching solution_tags:', err);
    return [];
  }
}

export async function insertSolutionTagToSupabase(tag: SolutionTag): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('solution_tags').upsert({
      id: tag.id,
      name_tamil: tag.nameTamil,
      name_english: tag.nameEnglish || '',
    });
    if (error) {
      console.error('[Supabase] Error inserting solution_tag:', error.message);
      return false;
    }
    return true;
  } catch (err: any) {
    console.error('[Supabase] Exception inserting solution_tag:', err?.message || err);
    return false;
  }
}

export async function updateSolutionTagInSupabase(
  id: string,
  updates: Partial<SolutionTag>
): Promise<boolean> {
  if (!supabase) return false;
  try {
    const payload: any = {};
    if (updates.nameTamil !== undefined) payload.name_tamil = updates.nameTamil;
    if (updates.nameEnglish !== undefined) payload.name_english = updates.nameEnglish;
    const { error } = await supabase.from('solution_tags').update(payload).eq('id', id);
    if (error) {
      console.error('[Supabase] Error updating solution_tag:', error.message);
      return false;
    }
    return true;
  } catch (err: any) {
    console.error('[Supabase] Exception updating solution_tag:', err?.message || err);
    return false;
  }
}

export async function deleteSolutionTagFromSupabase(id: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('solution_tags').delete().eq('id', id);
    if (error) {
      console.error('[Supabase] Error deleting solution_tag:', error.message);
      return false;
    }
    return true;
  } catch (err: any) {
    console.error('[Supabase] Exception deleting solution_tag:', err?.message || err);
    return false;
  }
}

// ==========================================
// SUBMISSIONS METHODS
// ==========================================

export const safeParseJson = (val: any) => {
  if (!val) return {};
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch { return val; }
  }
  return val;
};

export function normalizeSupabaseSubmission(row: any): TempleSubmission {
  const templeData = safeParseJson(row.temple_data);
  const submittedBy = safeParseJson(row.submitted_by);
  const reviewedBy = row.reviewed_by ? safeParseJson(row.reviewed_by) : undefined;

  const normalizedVideos = normalizeTempleVideoUrls(templeData?.videoUrls, templeData?.videoUrl);

  return {
    id: row.id,
    type: row.type || 'new',
    templeId: row.temple_id || undefined,
    templeData: {
      name: templeData?.name || 'Sacred Temple',
      location: templeData?.location || '',
      state: templeData?.state || 'Tamil Nadu',
      planets: Array.isArray(templeData?.planets) ? templeData.planets : [],
      deity: templeData?.deity || 'shivan',
      significance: templeData?.significance || templeData?.descriptionTamil || '',
      imageUrl: templeData?.imageUrl || '',
      videoUrl: normalizedVideos[0] || '',
      videoUrls: normalizedVideos,
      timings: templeData?.timings || '',
      history: templeData?.history || '',
      poojaDetails: templeData?.poojaDetails || '',
      contactNumber: templeData?.contactNumber || '',
      jothidarPaarvai: Boolean(templeData?.jothidarPaarvai || (templeData?.jothidarPaarvaiNotes && templeData.jothidarPaarvaiNotes.trim())),
      jothidarPaarvaiNotes: templeData?.jothidarPaarvaiNotes || '',
      solutionTags: Array.isArray(templeData?.solutionTags) ? templeData.solutionTags : [],
      remedies: [],
    },
    previousData: row.previous_data ? safeParseJson(row.previous_data) : undefined,
    submittedBy: {
      id: submittedBy?.id || 'contributor',
      name: submittedBy?.name || 'Contributor',
      email: submittedBy?.email || '',
      role: submittedBy?.role || 'contributor',
    },
    submittedAt: row.submitted_at || new Date().toISOString(),
    status: (row.status || 'pending').toLowerCase() as 'pending' | 'approved' | 'rejected',
    reviewedBy: reviewedBy ? {
      id: reviewedBy?.id || '',
      name: reviewedBy?.name || '',
      role: reviewedBy?.role || '',
    } : undefined,
    reviewedAt: row.reviewed_at || undefined,
    reviewNotes: row.review_notes || '',
  };
}

export async function fetchSubmissionsFromSupabase(): Promise<TempleSubmission[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .order('submitted_at', { ascending: false });

    if (error) {
      console.warn('[Supabase] Could not fetch submissions:', error.message);
      return [];
    }

    return (data || []).map(normalizeSupabaseSubmission);
  } catch (err: any) {
    console.warn('[Supabase] Exception fetching submissions:', err);
    return [];
  }
}

export async function insertSubmissionToSupabase(sub: TempleSubmission): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('submissions').upsert({
      id: sub.id,
      type: sub.type,
      temple_id: sub.templeId,
      temple_data: sub.templeData,
      previous_data: sub.previousData,
      submitted_by: sub.submittedBy,
      submitted_at: sub.submittedAt,
      status: sub.status,
      reviewed_by: sub.reviewedBy,
      reviewed_at: sub.reviewedAt,
      review_notes: sub.reviewNotes,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function updateSubmissionInSupabase(id: string, updates: Partial<TempleSubmission>): Promise<boolean> {
  if (!supabase) return false;
  try {
    const payload: any = {};
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.templeId !== undefined) payload.temple_id = updates.templeId;
    if (updates.reviewedBy !== undefined) payload.reviewed_by = updates.reviewedBy;
    if (updates.reviewedAt !== undefined) payload.reviewed_at = updates.reviewedAt;
    if (updates.reviewNotes !== undefined) payload.review_notes = updates.reviewNotes;
    if (updates.templeData !== undefined) payload.temple_data = updates.templeData;

    const { error } = await supabase.from('submissions').update(payload).eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

// ==========================================
// SUPABASE STORAGE (IMAGE UPLOADS)
// ==========================================

export async function uploadImageToSupabaseStorage(
  base64Data: string,
  fileName: string,
  mimeType: string = 'image/jpeg'
): Promise<{ url: string | null; error?: string }> {
  if (!supabase) {
    return { url: null, error: 'Supabase is not configured on the backend server.' };
  }

  try {
    const base64Clean = base64Data.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Clean, 'base64');
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'temple-images';

    const ext = fileName.includes('.') ? fileName.split('.').pop() : 'jpg';
    const cleanName = fileName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filePath = `temples/${Date.now()}-${cleanName}.${ext}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, buffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (error) {
      console.warn(`[Supabase Storage] Upload error to bucket '${bucket}':`, error.message);
      return { url: null, error: error.message };
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return { url: publicUrlData.publicUrl };
  } catch (err: any) {
    console.error('[Supabase Storage] Exception during upload:', err.message);
    return { url: null, error: err.message };
  }
}

// ==========================================
// STANDALONE நாம விளக்கம் (NAAMA VILAKKAM) & FEATURE FLAGS
// ==========================================

export async function fetchFeatureFlagFromSupabase(
  key: string
): Promise<{ available: boolean; enabled?: boolean }> {
  if (!supabase) return { available: false };
  try {
    const { data, error } = await supabase
      .from('app_feature_flags')
      .select('enabled')
      .eq('key', key)
      .maybeSingle();

    if (error) {
      return { available: false };
    }
    if (!data) {
      return { available: true };
    }
    return { available: true, enabled: Boolean(data.enabled) };
  } catch {
    return { available: false };
  }
}

export async function upsertFeatureFlagToSupabase(key: string, enabled: boolean): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('app_feature_flags').upsert({
      key,
      enabled: Boolean(enabled),
      updated_at: new Date().toISOString(),
    });
    if (error) {
      console.warn('[Supabase] Could not upsert app_feature_flags:', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function fetchNaamaVilakkamFromSupabase(): Promise<{
  available: boolean;
  entries: NaamaVilakkamEntry[];
}> {
  if (!supabase) return { available: false, entries: [] };
  try {
    const [masterRes, planetsRes] = await Promise.all([
      supabase.from('naama_vilakkam').select('*').order('created_at', { ascending: false }),
      supabase.from('naama_vilakkam_planets').select('naama_id, planet_id'),
    ]);

    if (masterRes.error) {
      console.warn('[Supabase] Could not fetch naama_vilakkam:', masterRes.error.message);
      return { available: false, entries: [] };
    }

    const planetMap = new Map<string, string[]>();
    if (!planetsRes.error && Array.isArray(planetsRes.data)) {
      for (const row of planetsRes.data as any[]) {
        if (!row?.naama_id || !row?.planet_id) continue;
        const list = planetMap.get(row.naama_id) || [];
        if (!list.includes(row.planet_id)) {
          list.push(row.planet_id);
          planetMap.set(row.naama_id, list);
        }
      }
    }

    const entries: NaamaVilakkamEntry[] = (masterRes.data || []).map((row: any) => ({
      id: row.id,
      nameTamil: row.name_tamil || '',
      planets: planetMap.get(row.id) || [],
      notes: row.notes || '',
      createdBy: row.created_by || undefined,
      createdAt: row.created_at || new Date().toISOString(),
      updatedAt: row.updated_at || row.created_at || new Date().toISOString(),
    }));

    return { available: true, entries };
  } catch (err) {
    console.warn('[Supabase] Exception fetching naama_vilakkam:', err);
    return { available: false, entries: [] };
  }
}

export async function syncNaamaPlanetsInSupabase(naamaId: string, planets: string[]): Promise<boolean> {
  if (!supabase || !naamaId) return false;
  const cleanPlanets = Array.from(new Set((planets || []).filter(p => typeof p === 'string' && p.trim())));
  try {
    const { error: delError } = await supabase
      .from('naama_vilakkam_planets')
      .delete()
      .eq('naama_id', naamaId);

    if (delError) {
      return false;
    }

    if (cleanPlanets.length === 0) return true;

    const rows = cleanPlanets.map(planetId => ({
      naama_id: naamaId,
      planet_id: planetId,
    }));

    const { error: insError } = await supabase
      .from('naama_vilakkam_planets')
      .upsert(rows, { onConflict: 'naama_id,planet_id' });

    return !insError;
  } catch {
    return false;
  }
}

export async function upsertNaamaVilakkamToSupabase(entry: NaamaVilakkamEntry): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('naama_vilakkam').upsert({
      id: entry.id,
      name_tamil: entry.nameTamil,
      notes: entry.notes || '',
      created_by: entry.createdBy || null,
      created_at: entry.createdAt,
      updated_at: entry.updatedAt,
    });
    if (error) {
      console.warn('[Supabase] Error upserting naama_vilakkam:', error.message);
      return false;
    }
    await syncNaamaPlanetsInSupabase(entry.id, entry.planets || []);
    return true;
  } catch (err: any) {
    console.warn('[Supabase] Exception upserting naama_vilakkam:', err?.message || err);
    return false;
  }
}

export async function deleteNaamaVilakkamFromSupabase(id: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('naama_vilakkam').delete().eq('id', id);
    if (error) {
      console.warn('[Supabase] Error deleting naama_vilakkam:', error.message);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}


