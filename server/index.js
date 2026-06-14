import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from './db.js';

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

function runAsync(db, sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function getAsync(db, sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing' });
    const db = getDb();
    const existing = await getAsync(db, 'SELECT * FROM users WHERE email = ?', [email]);
    if (existing) return res.status(409).json({ error: 'User exists' });
    const hash = await bcrypt.hash(password, 10);
    await runAsync(db, 'INSERT INTO users (name,email,passwordHash) VALUES (?,?,?)', [name||'', email, hash]);
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server' });
  }
});

app.post('/api/login', async (req,res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing' });
    const db = getDb();
    const user = await getAsync(db, 'SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ error: 'Invalid' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid' });
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, paid: !!user.paid } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server' });
  }
});

function authMiddleware(req,res,next){
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'No auth' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Bad auth' });
  const token = parts[1];
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch(e){
    return res.status(401).json({ error: 'Invalid token' });
  }
}

app.post('/api/payment/verify', authMiddleware, async (req,res) => {
  try{
    const { reference } = req.body;
    if (!reference || !/^\d{10}$/.test(reference)) return res.status(400).json({ error: 'Invalid reference' });
    const db = getDb();
    await runAsync(db, 'UPDATE users SET paid = 1, paymentRef = ? WHERE id = ?', [reference, req.user.id]);
    return res.json({ ok: true, reference });
  }catch(err){
    console.error(err);
    return res.status(500).json({ error: 'server' });
  }
});

app.get('/api/payment/status', authMiddleware, async (req,res) => {
  try{
    const db = getDb();
    const user = await getAsync(db, 'SELECT id,paid,paymentRef,name,email FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'Not found' });
    return res.json({ paid: !!user.paid, reference: user.paymentRef || null, name: user.name, email: user.email });
  }catch(err){
    console.error(err);
    return res.status(500).json({ error: 'server' });
  }
});

app.get('/api/profile', authMiddleware, async (req,res) => {
  try{
    const db = getDb();
    const user = await getAsync(db, 'SELECT id,name,email,paid FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'Not found' });
    return res.json({ user });
  }catch(err){
    console.error(err);
    return res.status(500).json({ error: 'server' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('API server listening on', PORT));
