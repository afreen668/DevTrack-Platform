import express from 'express';
import cors from 'cors';
import db from './db.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT id, name, email, role FROM users WHERE email = ? AND password = ?').get(email, password);
  
  if (user) {
    res.json({ success: true, user });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.get('/api/bugs', (req, res) => {
  const bugs = db.prepare('SELECT * FROM bugs ORDER BY createdAt DESC').all();
  res.json(bugs);
});

app.post('/api/bugs', (req, res) => {
  const { title, area, severity, description, reproSteps, qaScreenshot, reportedBy } = req.body;
  const count = db.prepare('SELECT COUNT(*) as count FROM bugs').get().count;
  const id = `BUG-${101 + count}`;

  const stmt = db.prepare(`
    INSERT INTO bugs (id, title, area, reportedBy, assignedTo, status, severity, description, reproSteps, qaScreenshot)
    VALUES (?, ?, ?, ?, 'Developer', 'Open', ?, ?, ?, ?)
  `);
  stmt.run(id, title, area, reportedBy || 'QA Tester', severity, description, reproSteps, qaScreenshot);

  const created = db.prepare('SELECT * FROM bugs WHERE id = ?').get(id);
  res.json(created);
});

app.put('/api/bugs/:id/fix', (req, res) => {
  const { id } = req.params;
  const { devNotes, devFixScreenshot } = req.body;

  const stmt = db.prepare(`
    UPDATE bugs 
    SET status = 'Fix Pending', devNotes = ?, devFixScreenshot = ?
    WHERE id = ?
  `);
  stmt.run(devNotes, devFixScreenshot, id);

  const updated = db.prepare('SELECT * FROM bugs WHERE id = ?').get(id);
  res.json(updated);
});

app.put('/api/bugs/:id/approve', (req, res) => {
  const { id } = req.params;

  const stmt = db.prepare("UPDATE bugs SET status = 'Resolved' WHERE id = ?");
  stmt.run(id);

  const updated = db.prepare('SELECT * FROM bugs WHERE id = ?').get(id);
  res.json(updated);
});

app.put('/api/bugs/:id/reopen', (req, res) => {
  const { id } = req.params;
  const { qaReopenNotes } = req.body;

  const stmt = db.prepare("UPDATE bugs SET status = 'Reopened', qaReopenNotes = ? WHERE id = ?");
  stmt.run(qaReopenNotes, id);

  const updated = db.prepare('SELECT * FROM bugs WHERE id = ?').get(id);
  res.json(updated);
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Backend SQLite Server running on http://localhost:${PORT}`);
});
