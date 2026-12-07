import crypto from 'node:crypto';
import Workspace from '../models/Workspace.js';

export function hashWorkspaceToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function generateWorkspaceToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Validates the cryptographic workspace token sent in `x-workspace-token`.
 * Tokens are stored as SHA-256 hashes in MongoDB so raw credentials are never persisted on the server.
 */
export async function requireWorkspace(req, res, next) {
  try {
    const rawToken = req.headers['x-workspace-token'];
    if (!rawToken || typeof rawToken !== 'string' || rawToken.length < 32) {
      return res.status(401).json({
        error: 'Workspace authentication required',
        code: 'WORKSPACE_TOKEN_MISSING',
      });
    }

    const tokenHash = hashWorkspaceToken(rawToken);
    const workspace = await Workspace.findOne({ tokenHash });
    if (!workspace) {
      return res.status(401).json({
        error: 'Invalid or expired workspace token',
        code: 'WORKSPACE_TOKEN_INVALID',
      });
    }

    workspace.lastActiveAt = new Date();
    await workspace.save();

    req.workspace = workspace;
    req.workspaceId = workspace._id;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Optional workspace middleware for public discovery routes so match scores
 * are computed if the caller has an active workspace, without blocking unauthenticated reads.
 */
export async function optionalWorkspace(req, res, next) {
  try {
    const rawToken = req.headers['x-workspace-token'];
    if (rawToken && typeof rawToken === 'string' && rawToken.length >= 32) {
      const tokenHash = hashWorkspaceToken(rawToken);
      const workspace = await Workspace.findOne({ tokenHash });
      if (workspace) {
        req.workspace = workspace;
        req.workspaceId = workspace._id;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}
