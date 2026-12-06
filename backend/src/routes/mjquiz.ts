import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { AuthenticatedRequest } from '../middleware/requireAdmin.js';

export interface MjQuizSourcesPayload {
  coursesText: string;
  questionsText: string;
  answersText: string;
  puzzlesText: string;
  sourceLabel: string;
}

const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes
let cachedSources: { data: MjQuizSourcesPayload; fetchedAt: number } | null = null;

function isValidQuizSources(val: Partial<MjQuizSourcesPayload>): val is MjQuizSourcesPayload {
  return (
    typeof val.questionsText === 'string' &&
    val.questionsText.trim().length > 0 &&
    typeof val.answersText === 'string' &&
    typeof val.puzzlesText === 'string'
  );
}

async function loadFromLocalPrivateWorkspace(): Promise<MjQuizSourcesPayload | null> {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const candidates = [
    process.env.MJQUIZ_DATA_DIR,
    path.resolve(__dirname, '../../../mjquiz-app/backend/data'),
    path.resolve(process.cwd(), 'mjquiz-app/backend/data'),
  ].filter((p): p is string => Boolean(p));

  for (const dirPath of candidates) {
    try {
      const qPath = path.join(dirPath, 'questions.txt');
      const aPath = path.join(dirPath, 'answers.txt');
      const pPath = path.join(dirPath, 'planet-puzzles.txt');
      const cPath = path.join(dirPath, 'courses.txt');

      if (fs.existsSync(qPath) && fs.existsSync(aPath) && fs.existsSync(pPath)) {
        const payload: MjQuizSourcesPayload = {
          questionsText: fs.readFileSync(qPath, 'utf-8'),
          answersText: fs.readFileSync(aPath, 'utf-8'),
          puzzlesText: fs.readFileSync(pPath, 'utf-8'),
          coursesText: fs.existsSync(cPath) ? fs.readFileSync(cPath, 'utf-8') : '',
          sourceLabel: 'Private Server (.txt Bank)',
        };
        if (isValidQuizSources(payload)) {
          return payload;
        }
      }
    } catch (err) {
      console.warn('[MJQuiz] Failed to read local private workspace files:', err);
    }
  }
  return null;
}

async function fetchGithubRawFile(
  repo: string,
  branch: string,
  filePath: string,
  token: string,
  optional = false
): Promise<string | null> {
  const cleanPath = filePath.replace(/^\/+/, '');
  const url = `https://api.github.com/repos/${repo}/contents/${cleanPath}?ref=${encodeURIComponent(branch)}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.raw+json',
      'User-Agent': 'mupporul-backend',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  if (!res.ok) {
    if (optional && res.status === 404) return '';
    console.warn(`[MJQuiz] Private GitHub fetch failed (${res.status}) for ${repo}/${cleanPath}`);
    return null;
  }

  return await res.text();
}

async function loadFromPrivateGithubRepo(): Promise<MjQuizSourcesPayload | null> {
  const token = (process.env.MJQUIZ_GITHUB_TOKEN || process.env.MJCLASS_GITHUB_TOKEN)?.trim();
  if (!token) return null;

  const repo = process.env.MJQUIZ_GITHUB_REPO?.trim() || 'mupporul/mjquiz';
  const branch = process.env.MJQUIZ_GITHUB_BRANCH?.trim() || 'main';
  const basePath = (process.env.MJQUIZ_GITHUB_BASE_PATH?.trim() || 'backend/data').replace(/^\/+|\/+$/g, '');
  const joinPath = (file: string) => (basePath ? `${basePath}/${file}` : file);

  const [questionsText, answersText, puzzlesText, coursesText] = await Promise.all([
    fetchGithubRawFile(repo, branch, joinPath('questions.txt'), token, false),
    fetchGithubRawFile(repo, branch, joinPath('answers.txt'), token, false),
    fetchGithubRawFile(repo, branch, joinPath('planet-puzzles.txt'), token, false),
    fetchGithubRawFile(repo, branch, joinPath('courses.txt'), token, true),
  ]);

  if (questionsText === null || answersText === null || puzzlesText === null) {
    return null;
  }

  const payload: MjQuizSourcesPayload = {
    questionsText,
    answersText,
    puzzlesText,
    coursesText: coursesText || '',
    sourceLabel: 'Private Server (GitHub Private Repo)',
  };

  if (!isValidQuizSources(payload)) {
    throw new Error('Private MJQuiz GitHub payload format is invalid.');
  }

  return payload;
}

async function resolveMjQuizSources(forceRefresh = false): Promise<MjQuizSourcesPayload> {
  if (!forceRefresh && cachedSources && Date.now() - cachedSources.fetchedAt < CACHE_TTL_MS) {
    return cachedSources.data;
  }

  const loaders = [loadFromLocalPrivateWorkspace, loadFromPrivateGithubRepo];
  for (const loader of loaders) {
    const result = await loader();
    if (result) {
      cachedSources = { data: result, fetchedAt: Date.now() };
      return result;
    }
  }

  throw new Error(
    'MJQuiz private source is not configured on this server. Set MJQUIZ_GITHUB_TOKEN or MJCLASS_GITHUB_TOKEN on the backend environment.'
  );
}

export const mjquizRouter = Router();

// All MJQuiz endpoints strictly require an authenticated Contributor or Admin session
mjquizRouter.use(requireAuth);
mjquizRouter.use((req: Request, res: Response, next: NextFunction) => {
  const role = (req as AuthenticatedRequest).authUser?.role;
  if (role !== 'contributor' && role !== 'admin') {
    res.status(403).json({
      success: false,
      error: 'Forbidden: MJQuiz is restricted to contributor and admin accounts.',
    });
    return;
  }
  next();
});

// GET /api/mjquiz/sources - Fetch private MJQuiz .txt sources for contributors and admins only
mjquizRouter.get('/sources', async (req: Request, res: Response) => {
  try {
    const forceRefresh = req.query.refresh === '1';
    const data = await resolveMjQuizSources(forceRefresh);
    res.json({
      success: true,
      data,
    });
  } catch (err: any) {
    const message = err?.message || 'Failed to load MJQuiz private content.';
    const isNotConfigured = message.toLowerCase().includes('not configured');
    res.status(isNotConfigured ? 503 : 500).json({
      success: false,
      error: message,
    });
  }
});
