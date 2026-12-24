'use server';

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { account, cookieName, db, digest } from '../lib/store';

const credentials = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).max(128),
});
const derive = (password, salt) => scryptSync(password, salt, 64);

async function signIn(userId) {
  const token = randomBytes(32).toString('hex');
  await db().query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '7 days')", [digest(token), userId]);
  (await cookies()).set(cookieName, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE !== 'false',
    path: '/', maxAge: 604800,
  });
  redirect('/');
}

export async function register(form) {
  const input = credentials.safeParse(Object.fromEntries(form));
  if (!input.success) redirect('/register?error=invalid');
  const { email, password } = input.data;
  const salt = randomBytes(16).toString('hex');
  const { rows } = await db().query(
    'INSERT INTO users (email, salt, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id',
    [email, salt, derive(password, salt).toString('hex')]
  );
  if (!rows.length) redirect('/register?error=exists');
  await signIn(rows[0].id);
}

export async function login(form) {
  const input = credentials.safeParse(Object.fromEntries(form));
  if (!input.success) redirect('/login?error=invalid');
  const { email, password } = input.data;
  const { rows: [user] } = await db().query('SELECT id, salt, password_hash FROM users WHERE email = $1', [email]);
  const hash = derive(password, user?.salt ?? '00000000000000000000000000000000');
  const expected = user ? Buffer.from(user.password_hash, 'hex') : Buffer.alloc(64);
  if (!timingSafeEqual(hash, expected) || !user) redirect('/login?error=invalid');
  await signIn(user.id);
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await db().query('DELETE FROM sessions WHERE token_hash = $1', [digest(token)]);
  jar.delete(cookieName);
  redirect('/login');
}

const expense = z.object({
  title: z.string().trim().min(1).max(100),
  amount: z.coerce.number().int().min(1).max(999999999),
  category: z.enum(['Food', 'Transport', 'Shopping', 'Bills', 'Other']),
  date: z.iso.date(),
});

export async function addExpense(form) {
  const user = await account();
  if (!user) redirect('/login');
  const input = expense.safeParse(Object.fromEntries(form));
  if (!input.success) redirect('/?error=invalid');
  const { title, amount, category, date } = input.data;
  await db().query('INSERT INTO expenses (user_id, title, amount, category, spent_on) VALUES ($1, $2, $3, $4, $5)', [user.id, title, amount, category, date]);
  revalidatePath('/');
  redirect('/');
}
