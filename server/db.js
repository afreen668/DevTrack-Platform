import Database from 'better-sqlite3';

const db = new Database('platform.db');

db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT CHECK(role IN ('manager', 'developer', 'tester')) NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bugs (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    area TEXT NOT NULL,
    reportedBy TEXT NOT NULL,
    assignedTo TEXT NOT NULL,
    status TEXT CHECK(status IN ('Open', 'Fix Pending', 'Resolved', 'Reopened')) NOT NULL DEFAULT 'Open',
    severity TEXT CHECK(severity IN ('Low', 'Medium', 'High', 'Critical')) NOT NULL,
    description TEXT NOT NULL,
    reproSteps TEXT,
    qaScreenshot TEXT,
    devFixScreenshot TEXT,
    devNotes TEXT,
    qaReopenNotes TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
if (userCount.count === 0) {
  const insertUser = db.prepare('INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)');
  insertUser.run('manager@team.com', 'password123', 'Alex Vance', 'manager');
  insertUser.run('dev@team.com', 'password123', 'Elena Rostova', 'developer');
  insertUser.run('tester@team.com', 'password123', 'Marcus Chen', 'tester');
}

const bugCount = db.prepare('SELECT COUNT(*) as count FROM bugs').get();
if (bugCount.count === 0) {
  const insertBug = db.prepare(`
    INSERT INTO bugs (id, title, area, reportedBy, assignedTo, status, severity, description, reproSteps, qaScreenshot, devFixScreenshot, devNotes, qaReopenNotes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  insertBug.run(
    'BUG-101',
    'OAuth 2.0 Token Expiration Handshake Fail',
    'Auth / Security API',
    'QA Tester',
    'Developer',
    'Open',
    'High',
    'When session reaches 15 mins refresh token fails to re-authenticate silently.',
    '1. Log in as any role\n2. Wait 15 mins\n3. Click dashboard task status',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60',
    null,
    '',
    ''
  );

  insertBug.run(
    'BUG-102',
    'Image Drag & Drop Upload Freeze on Safari',
    'Task Modal UI',
    'QA Tester',
    'Developer',
    'Fix Pending',
    'Medium',
    'Dragging png image over modal overlay locks UI thread on WebKit engine.',
    '1. Open modal\n2. Drag file into container\n3. Interface non-responsive',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=60',
    'Added WebKit preventDefault event listener and async file slice reader.',
    ''
  );

  insertBug.run(
    'BUG-103',
    'PostgreSQL Connection Leak in Analytics Query',
    'Backend Database',
    'QA Tester',
    'Developer',
    'Resolved',
    'Critical',
    'Workspace metrics endpoint does not return connection back to pool after query execution.',
    '1. Refresh manager dashboard 50 times sequentially\n2. Database pool reaches 100% capacity',
    'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=600&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&auto=format&fit=crop&q=60',
    'Wrapped db context inside using block and ensured pool drain on promise resolve.',
    ''
  );
}

export default db;
