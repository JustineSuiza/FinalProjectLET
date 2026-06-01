import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'accounts.json');
const ATTEMPTS_FILE = path.join(DATA_DIR, 'quiz-attempts.json');
const PORT = Number(process.env.API_PORT || 3001);

const SEED_ACCOUNTS = [
  {
    id: 'acc-superadmin',
    email: 'superadmin@demo.com',
    name: 'Super Admin',
    password: 'admin123',
    role: 'super-admin',
    active: true,
    lastActiveAt: Date.now(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'acc-teacher',
    email: 'teacher@demo.com',
    name: 'Demo Teacher',
    password: 'teacher123',
    role: 'teacher',
    active: true,
    lastActiveAt: Date.now() - 2 * 60 * 60 * 1000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'acc-student',
    email: 'student@demo.com',
    name: 'Demo Student',
    password: 'student123',
    role: 'student',
    active: true,
    lastActiveAt: Date.now() - 24 * 60 * 60 * 1000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

async function readAccounts() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(SEED_ACCOUNTS, null, 2));
    return [...SEED_ACCOUNTS];
  }
}

async function writeAccounts(accounts) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(accounts, null, 2));
}

async function readQuizAttempts() {
  try {
    const raw = await fs.readFile(ATTEMPTS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(ATTEMPTS_FILE, '[]');
    return [];
  }
}

async function writeQuizAttempts(attempts) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(ATTEMPTS_FILE, JSON.stringify(attempts, null, 2));
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/accounts', async (_req, res) => {
  const accounts = await readAccounts();
  res.json(accounts);
});

app.post('/api/accounts', async (req, res) => {
  const account = req.body;
  if (!account?.email || !account?.name || !account?.password || !account?.role) {
    res.status(400).json({ error: 'Missing required account fields.' });
    return;
  }

  const normalized = {
    ...account,
    id: account.id || `acc-${Date.now()}`,
    email: String(account.email).trim().toLowerCase(),
    name: String(account.name).trim(),
    active: account.active !== false,
    createdAt: account.createdAt || Date.now(),
    updatedAt: Date.now(),
  };

  const accounts = await readAccounts();
  if (accounts.some((a) => a.email === normalized.email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  accounts.push(normalized);
  await writeAccounts(accounts);
  res.status(201).json(normalized);
});

app.put('/api/accounts/:id', async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const accounts = await readAccounts();
  const index = accounts.findIndex((a) => a.id === id);

  if (index === -1) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  const email = String(updates.email ?? accounts[index].email).trim().toLowerCase();
  if (accounts.some((a) => a.id !== id && a.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  accounts[index] = {
    ...accounts[index],
    ...updates,
    id,
    email,
    updatedAt: Date.now(),
  };

  await writeAccounts(accounts);
  res.json(accounts[index]);
});

app.delete('/api/accounts/:id', async (req, res) => {
  const { id } = req.params;
  const accounts = await readAccounts();
  const next = accounts.filter((a) => a.id !== id);

  if (next.length === accounts.length) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  await writeAccounts(next);
  res.status(204).end();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/quiz-attempts', async (req, res) => {
  const attempts = await readQuizAttempts();
  const userId = req.query.userId;

  if (userId) {
    res.json(attempts.filter((a) => a.userId === userId));
    return;
  }

  res.json(attempts);
});

app.post('/api/quiz-attempts', async (req, res) => {
  const attempt = req.body;

  if (!attempt?.id || !attempt?.userId || attempt.score === undefined) {
    res.status(400).json({ error: 'Missing required quiz attempt fields.' });
    return;
  }

  const attempts = await readQuizAttempts();
  const existing = attempts.findIndex((a) => a.id === attempt.id);

  if (existing >= 0) {
    attempts[existing] = attempt;
  } else {
    attempts.push(attempt);
  }

  await writeQuizAttempts(attempts);
  res.status(201).json(attempt);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`LET Review API running on http://0.0.0.0:${PORT}`);
});
