import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Router, Request, Response } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { supabase } from '../db/supabaseClient.js';

export interface MjClassBookPayload {
  chapters: Array<{
    chapterNumber: number;
    volume: string;
    titleTamil: string;
    titleEnglish: string;
    startPageIndex: number;
  }>;
  pages: Array<{
    id: string;
    pageNumber: number;
    chapterNumber?: number;
    volume: string;
    sectionTag: string;
    titleTamil: string;
    titleEnglish?: string;
    kind: string;
    htmlContent: string;
  }>;
}

const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes
let cachedBook: { data: MjClassBookPayload; source: string; fetchedAt: number } | null = null;

function isValidBookPayload(val: unknown): val is MjClassBookPayload {
  if (!val || typeof val !== 'object') return false;
  const candidate = val as Record<string, unknown>;
  return Array.isArray(candidate.chapters) && Array.isArray(candidate.pages) && candidate.pages.length > 0;
}

async function loadFromLocalPrivateWorkspace(): Promise<{ data: MjClassBookPayload; source: string } | null> {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const candidates = [
    process.env.MJCLASS_BOOK_JSON_PATH,
    path.resolve(__dirname, '../../../mjclass-app/bookContent.json'),
    path.resolve(process.cwd(), 'mjclass-app/bookContent.json'),
  ].filter((p): p is string => Boolean(p));

  for (const candidatePath of candidates) {
    try {
      if (fs.existsSync(candidatePath)) {
        const raw = fs.readFileSync(candidatePath, 'utf-8');
        const parsed = JSON.parse(raw);
        if (isValidBookPayload(parsed)) {
          return { data: parsed, source: 'local-private-file' };
        }
      }
    } catch (err) {
      console.warn('[MJClass] Failed to read local bookContent.json:', err);
    }
  }
  return null;
}

async function loadFromPrivateGithubRepo(): Promise<{ data: MjClassBookPayload; source: string } | null> {
  const token = process.env.MJCLASS_GITHUB_TOKEN?.trim();
  if (!token) return null;

  const repo = process.env.MJCLASS_GITHUB_REPO?.trim() || 'mupporul/mjclass';
  const branch = process.env.MJCLASS_GITHUB_BRANCH?.trim() || 'main';
  const filePath = process.env.MJCLASS_GITHUB_PATH?.trim() || 'bookContent.json';

  const url = `https://api.github.com/repos/${repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.raw+json',
      'User-Agent': 'mupporul-backend',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  if (!res.ok) {
    console.warn(`[MJClass] Private GitHub fetch failed (${res.status}) for ${repo}/${filePath}`);
    return null;
  }

  const parsed = await res.json();
  if (!isValidBookPayload(parsed)) {
    throw new Error('Private MJClass GitHub payload format is invalid.');
  }
  return { data: parsed, source: 'private-github' };
}

async function loadFromSupabasePrivateTable(): Promise<{ data: MjClassBookPayload; source: string } | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('mjclass_books')
      .select('payload')
      .eq('id', 'mahajothish-v1')
      .maybeSingle();

    if (error || !data?.payload) return null;
    if (!isValidBookPayload(data.payload)) return null;
    return { data: data.payload, source: 'supabase-private' };
  } catch {
    return null;
  }
}

async function resolveMjClassBook(forceRefresh = false): Promise<{ data: MjClassBookPayload; source: string }> {
  if (!forceRefresh && cachedBook && Date.now() - cachedBook.fetchedAt < CACHE_TTL_MS) {
    return { data: cachedBook.data, source: cachedBook.source };
  }

  const loaders = [
    loadFromLocalPrivateWorkspace,
    loadFromPrivateGithubRepo,
    loadFromSupabasePrivateTable,
  ];

  for (const loader of loaders) {
    const result = await loader();
    if (result) {
      cachedBook = { ...result, fetchedAt: Date.now() };
      return result;
    }
  }

  throw new Error(
    'MJClass private book source is not configured on this server. Set MJCLASS_GITHUB_TOKEN on the backend environment.'
  );
}

export const mjclassRouter = Router();

// All MJClass endpoints strictly require an authenticated Admin user
mjclassRouter.use(requireAdmin);

// GET /api/mjclass/book - Fetch private Mahajothish book content for authenticated Admin only
mjclassRouter.get('/book', async (req: Request, res: Response) => {
  try {
    const forceRefresh = req.query.refresh === '1';
    const { data } = await resolveMjClassBook(forceRefresh);
    res.json({
      success: true,
      data: {
        chapters: data.chapters,
        pages: data.pages,
      },
    });
  } catch (err: any) {
    const message = err?.message || 'Failed to load MJClass book content.';
    const isNotConfigured = message.toLowerCase().includes('not configured');
    res.status(isNotConfigured ? 503 : 500).json({
      success: false,
      error: message,
    });
  }
});
