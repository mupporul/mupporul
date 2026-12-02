import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Router, Request, Response } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';

export interface StorybookManifest {
  title: string;
  subtitle: string;
  kicker: string;
  coverImage: string;
  guruAvatar: string;
  backCover: {
    kicker: string;
    title: string;
    subtitle?: string;
    narrative?: string[];
  };
  characters: Record<string, unknown>;
  characterOrder: string[];
  classOrder: string[];
  plannedTotalClasses?: number;
}

export interface StorybookPayload {
  manifest: StorybookManifest;
  classes: unknown[];
  source: string;
}

const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes
let cachedStorybook: { data: StorybookPayload; fetchedAt: number } | null = null;
const cachedAssets = new Map<string, { buffer: Buffer; contentType: string; fetchedAt: number }>();

const SAFE_ASSET_NAME_RE = /^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp|svg)$/i;
const SAFE_CLASS_ID_RE = /^[a-zA-Z0-9_-]+$/;

function getContentType(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'image/jpeg';
}

function getGithubConfig() {
  const token = (process.env.AVR_BOOK_GITHUB_TOKEN || process.env.MJCLASS_GITHUB_TOKEN)?.trim() || '';
  const repo = process.env.AVR_BOOK_GITHUB_REPO?.trim() || 'mupporul/avr-jothidam-book';
  const branch = process.env.AVR_BOOK_GITHUB_BRANCH?.trim() || 'main';
  const basePath = (process.env.AVR_BOOK_GITHUB_PATH?.trim() || 'book-data').replace(/^\/+|\/+$/g, '');
  return { token, repo, branch, basePath };
}

function getLocalBookDataDir(): string | null {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const candidates = [
    process.env.AVR_BOOK_LOCAL_DIR,
    path.resolve(__dirname, '../../../avr-storybook/book-data'),
    path.resolve(process.cwd(), 'avr-storybook/book-data'),
  ].filter((p): p is string => Boolean(p));

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'manifest.json'))) {
      return dir;
    }
  }
  return null;
}

function isValidManifest(val: unknown): val is StorybookManifest {
  if (!val || typeof val !== 'object') return false;
  const obj = val as Record<string, unknown>;
  return (
    typeof obj.title === 'string' &&
    Array.isArray(obj.classOrder) &&
    obj.classOrder.length > 0 &&
    Boolean(obj.characters) &&
    Array.isArray(obj.characterOrder)
  );
}

async function fetchGithubRawJson(repo: string, branch: string, filePath: string, token: string): Promise<unknown> {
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
    throw new Error(`Private GitHub fetch failed (${res.status}) for ${repo}/${filePath}`);
  }
  return res.json();
}

async function loadFromPrivateGithubRepo(): Promise<StorybookPayload | null> {
  const { token, repo, branch, basePath } = getGithubConfig();
  if (!token) return null;

  const manifestRaw = await fetchGithubRawJson(repo, branch, `${basePath}/manifest.json`, token);
  if (!isValidManifest(manifestRaw)) {
    throw new Error('Private AVR Storybook manifest.json format is invalid.');
  }

  const validClassIds = manifestRaw.classOrder.filter((id) => SAFE_CLASS_ID_RE.test(id));
  const classes = await Promise.all(
    validClassIds.map((classId) =>
      fetchGithubRawJson(repo, branch, `${basePath}/classes/${classId}.json`, token)
    )
  );

  return {
    manifest: manifestRaw,
    classes,
    source: 'private-github',
  };
}

async function loadFromLocalWorkspace(): Promise<StorybookPayload | null> {
  const localDir = getLocalBookDataDir();
  if (!localDir) return null;

  const manifestRaw = JSON.parse(fs.readFileSync(path.join(localDir, 'manifest.json'), 'utf-8'));
  if (!isValidManifest(manifestRaw)) return null;

  const validClassIds = manifestRaw.classOrder.filter((id) => SAFE_CLASS_ID_RE.test(id));
  const classes = validClassIds
    .map((classId) => {
      const clsPath = path.join(localDir, 'classes', `${classId}.json`);
      if (!fs.existsSync(clsPath)) return null;
      return JSON.parse(fs.readFileSync(clsPath, 'utf-8'));
    })
    .filter(Boolean);

  return {
    manifest: manifestRaw,
    classes,
    source: 'local-private-dir',
  };
}

async function resolveStorybook(forceRefresh = false): Promise<StorybookPayload> {
  if (!forceRefresh && cachedStorybook && Date.now() - cachedStorybook.fetchedAt < CACHE_TTL_MS) {
    return cachedStorybook.data;
  }

  if (forceRefresh) {
    cachedAssets.clear();
  }

  const loaders = [loadFromPrivateGithubRepo, loadFromLocalWorkspace];
  for (const loader of loaders) {
    try {
      const result = await loader();
      if (result) {
        cachedStorybook = { data: result, fetchedAt: Date.now() };
        return result;
      }
    } catch (err) {
      console.warn('[AVR Storybook] Loader failed, trying next:', err);
    }
  }

  throw new Error(
    'AVR Storybook private source is not configured on this server. Set AVR_BOOK_GITHUB_TOKEN (or MJCLASS_GITHUB_TOKEN) on the backend environment.'
  );
}

async function resolveStorybookAsset(filename: string): Promise<{ buffer: Buffer; contentType: string }> {
  const cached = cachedAssets.get(filename);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return { buffer: cached.buffer, contentType: cached.contentType };
  }

  const { token, repo, branch, basePath } = getGithubConfig();
  if (token) {
    const url = `https://api.github.com/repos/${repo}/contents/${basePath}/images/${filename}?ref=${encodeURIComponent(branch)}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github.raw+json',
        'User-Agent': 'mupporul-backend',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });
    if (res.ok) {
      const arrayBuf = await res.arrayBuffer();
      const entry = {
        buffer: Buffer.from(arrayBuf),
        contentType: getContentType(filename),
        fetchedAt: Date.now(),
      };
      cachedAssets.set(filename, entry);
      return { buffer: entry.buffer, contentType: entry.contentType };
    }
  }

  const localDir = getLocalBookDataDir();
  if (localDir) {
    const localImgPath = path.join(localDir, 'images', filename);
    if (fs.existsSync(localImgPath)) {
      const entry = {
        buffer: fs.readFileSync(localImgPath),
        contentType: getContentType(filename),
        fetchedAt: Date.now(),
      };
      cachedAssets.set(filename, entry);
      return { buffer: entry.buffer, contentType: entry.contentType };
    }
  }

  throw new Error(`Storybook asset "${filename}" not found.`);
}

export const storybookRouter = Router();

// All AVR Storybook endpoints strictly require an authenticated Admin user
storybookRouter.use(requireAdmin);

// GET /api/storybook/book - Fetch private Guru AVR Sathish Kumar 15-class storybook data
storybookRouter.get('/book', async (req: Request, res: Response) => {
  try {
    const forceRefresh = req.query.refresh === '1';
    const data = await resolveStorybook(forceRefresh);
    res.json({
      success: true,
      data,
    });
  } catch (err: any) {
    const message = err?.message || 'Failed to load private AVR Storybook content.';
    const isNotConfigured = message.toLowerCase().includes('not configured');
    res.status(isNotConfigured ? 503 : 500).json({
      success: false,
      error: message,
    });
  }
});

// GET /api/storybook/asset/:filename - Proxy private storybook illustrations for Admin session
storybookRouter.get('/asset/:filename', async (req: Request, res: Response) => {
  const filename = String(req.params.filename || '').trim();
  if (!SAFE_ASSET_NAME_RE.test(filename)) {
    res.status(400).json({
      success: false,
      error: 'Invalid storybook asset filename.',
    });
    return;
  }

  try {
    const { buffer, contentType } = await resolveStorybookAsset(filename);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.send(buffer);
  } catch (err: any) {
    res.status(404).json({
      success: false,
      error: err?.message || 'Storybook asset not found.',
    });
  }
});
