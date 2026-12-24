import { Pool } from 'pg';
import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';

const globalStore = globalThis;
export function db() {
  if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL before starting the app.');
  return globalStore.expensePool ??= new Pool({ connectionString: process.env.DATABASE_URL });
}
export const digest = token => createHash('sha256').update(token).digest('hex');
export const cookieName = 'expense_session';

export async function account() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const { rows } = await db().query(
    'SELECT users.id, users.email FROM sessions JOIN users ON users.id = sessions.user_id WHERE token_hash = $1 AND expires_at > now()',
    [digest(token)]
  );
  return rows[0] ?? null;
}
