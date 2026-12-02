import { Request, Response, NextFunction } from 'express';
import { db } from '../db/database.js';
import { verifyAuthToken } from '../utils/authToken.js';
import { Role } from '../types.js';

export interface AuthenticatedRequest extends Request {
  authUser?: {
    id: string;
    username: string;
    role: Role;
  };
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Admin authentication required.',
    });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const claims = verifyAuthToken(token);
  if (!claims) {
    res.status(401).json({
      success: false,
      error: 'Invalid or expired session token. Please verify your admin password.',
    });
    return;
  }

  try {
    await db.syncFromSupabase();
    const user = db.getUserById(claims.sub);
    if (!user || user.role !== 'admin') {
      res.status(403).json({
        success: false,
        error: 'Forbidden: Only administrators can access this resource.',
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
      error: err?.message || 'Failed to verify administrator privileges.',
    });
  }
}
