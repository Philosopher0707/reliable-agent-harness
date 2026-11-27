import fs from 'node:fs';
import path from 'node:path';

/**
 * Resolves a candidate path inside `workspaceRoot` and fails closed if it
 * contains null bytes, traverses outside the root, or escapes via symlink.
 */
export function resolveSafeWorkspacePath(
  workspaceRoot: string,
  candidatePath: string,
): string {
  if (!candidatePath || candidatePath.includes('\0')) {
    throw new Error('Invalid path: empty or contains null byte');
  }

  const rootReal = fs.realpathSync(path.resolve(workspaceRoot));
  const resolved = path.resolve(rootReal, candidatePath);

  if (!isWithinRoot(rootReal, resolved)) {
    throw new Error(`Path escapes workspace root: ${candidatePath}`);
  }

  // If the target or its parent exists, verify realpath also stays inside rootReal
  if (fs.existsSync(resolved)) {
    const targetReal = fs.realpathSync(resolved);
    if (!isWithinRoot(rootReal, targetReal)) {
      throw new Error(`Symlink escapes workspace root: ${candidatePath}`);
    }
    return targetReal;
  }

  const parentDir = path.dirname(resolved);
  if (fs.existsSync(parentDir)) {
    const parentReal = fs.realpathSync(parentDir);
    if (!isWithinRoot(rootReal, parentReal)) {
      throw new Error(`Parent symlink escapes workspace root: ${candidatePath}`);
    }
  }

  return resolved;
}

function isWithinRoot(rootReal: string, target: string): boolean {
  const rel = path.relative(rootReal, target);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}
