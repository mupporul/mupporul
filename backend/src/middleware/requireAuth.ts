import { Request, Response, NextFunction } from 'express';
import { db } from '../db/database.js';
import { verifyAuthToken } from '../utils/authToken.js';
import { AuthenticatedRequest } from './requireAdmin.js';

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in to access MJQuiz.',
    });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const claims = verifyAuthToken(token);
  if (!claims) {
    res.status(401).json({
      success: false,
      error: 'Invalid or expired session token. Please verify your password.',
    });
    return;
  }

  try {
    await db.syncFromSupabase();
    const user = db.getUserById(claims.sub);
    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Session user account no longer exists.',
      });
      return;
    }

    (req as AuthenticatedRequest).authUser = {
      id: user.id,
      username: user.username,
      role: user.role,
    };
    next();
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err?.message || 'Failed to verify user session.',
    });
  }
}
