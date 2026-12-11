
'use strict';

// Community Wellbeing Hub - Node.js HTTP server with SQLite
// Compatible with Node.js 22.5+.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

if (process.env.NODE_ENV === 'production' && !ADMIN_TOKEN) {
  throw new Error('ADMIN_TOKEN must be configured in production.');
}

const DB_DIR = path.join(ROOT, 'data');
fs.mkdirSync(DB_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DB_DIR, 'wellbeing.db'));

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL,
    attendees INTEGER NOT NULL CHECK(attendees BETWEEN 1 AND 4),
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const allowedEvents = new Set([
  'Neighbourhood morning walk',
  'Mindful art and tea',
  'Family games afternoon',
  'Gentle movement for beginners'
]);

const allowedTopics = new Set([
  'Service information',
  'Events and activities',
  'Family support',
  'Accessibility request',
  'Something else'
]);

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const rate = new Map();

function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  };
}

function send(res, status, data) {
  res.writeHead(status, {
    ...securityHeaders(),
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });

  res.end(JSON.stringify(data));
}

function getBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';

    req.on('data', chunk => {
      raw += chunk;

      if (raw.length > 12000) {
        reject(new Error('Request too large'));
        req.destroy();
      }
    });

    req.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });

    req.on('error', reject);
  });
}

function str(value, max) {
  return typeof value === 'string'
    ? value.trim().slice(0, max)
    : '';
}

function validEmail(value) {
  return typeof value === 'string' &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) &&
    value.length <= 254;
}

function rateLimited(req) {
  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();

  const entry = rate.get(ip) || {
    start: now,
    count: 0
  };

  if (now - entry.start > 60000) {
    entry.start = now;
    entry.count = 0;
  }

  entry.count++;
  rate.set(ip, entry);

  return entry.count > 20;
}

function authorized(req) {
  const supplied = Buffer.from(
    String(req.headers['x-admin-token'] || '')
  );

  const expected = Buffer.from(ADMIN_TOKEN);

  return (
    ADMIN_TOKEN !== 'change-this-demo-token' &&
    supplied.length === expected.length &&
    crypto.timingSafeEqual(supplied, expected)
  );
}

function serveFile(req, res) {
  let pathname;

  try {
    pathname = decodeURIComponent(
      new URL(req.url, 'http://localhost').pathname
    );
  } catch {
    res.writeHead(400);
    return res.end('Bad request');
  }

  if (pathname === '/') {
    pathname = '/index.html';
  }

  const target = path.resolve(ROOT, '.' + pathname);
  const relativePath = path.relative(ROOT, target);

  // Prevent requests from accessing files outside the website directory.
  if (
    relativePath.startsWith('..') ||
    path.isAbsolute(relativePath)
  ) {
    res.writeHead(403, securityHeaders());
    return res.end('Forbidden');
  }

  fs.stat(target, (statError, stats) => {
    if (statError || !stats.isFile()) {
      res.writeHead(404, {
        ...securityHeaders(),
        'Content-Type': 'text/plain; charset=utf-8'
      });

      return res.end('Not Found');
    }

    fs.readFile(target, (error, data) => {
      if (error) {
        console.error('File read error:', error.message);
        res.writeHead(500, securityHeaders());
        return res.end('Unable to load this page');
      }

      res.writeHead(200, {
        ...securityHeaders(),
        'Content-Type':
          mime[path.extname(target).toLowerCase()] ||
          'application/octet-stream',
        'Content-Length': data.length,
        'Cache-Control': 'no-cache'
      });

      if (req.method === 'HEAD') {
        return res.end();
      }

      res.end(data);
    });
  });
}

const server = http.createServer(async (req, res) => {
  console.log('INCOMING REQUEST:', req.method, req.url);

  let url;

  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    return send(res, 400, {
      error: 'Invalid request URL'
    });
  }

  if (
    req.method === 'POST' &&
    url.pathname.startsWith('/api/') &&
    rateLimited(req)
  ) {
    return send(res, 429, {
      error: 'Too many requests. Please wait and try again.'
    });
  }

  try {
    // API health check
    if (
      req.method === 'GET' &&
      url.pathname === '/api/health'
    ) {
      return send(res, 200, {
        status: 'ok',
        service: 'Wellbeing Hub API',
        database: 'connected'
      });
    }

    // Booking submission
    if (
      req.method === 'POST' &&
      url.pathname === '/api/bookings'
    ) {
      const b = await getBody(req);

      const event = str(b.event, 100);
      const first = str(b.firstName, 60);
      const last = str(b.lastName, 60);
      const email = str(b.email, 254);
      const notes = str(b.notes, 800);
      const attendees = Number(b.attendees);

      if (
        !allowedEvents.has(event) ||
        !first ||
        !last ||
        !validEmail(email) ||
        !Number.isInteger(attendees) ||
        attendees < 1 ||
        attendees > 4
      ) {
        return send(res, 400, {
          error: 'Please check all required booking details.'
        });
      }

      const result = db.prepare(`
        INSERT INTO bookings
        (event, first_name, last_name, email, attendees, notes)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(event, first, last, email, attendees, notes);

      return send(res, 201, {
        message: 'Your registration has been saved.',
        bookingId: Number(result.lastInsertRowid)
      });
    }

    // Contact message submission
    if (
      req.method === 'POST' &&
      url.pathname === '/api/messages'
    ) {
      const b = await getBody(req);

      const name = str(b.name, 100);
      const email = str(b.email, 254);
      const topic = str(b.topic, 80);
      const message = str(b.message, 1200);

      if (
        !name ||
        !validEmail(email) ||
        !allowedTopics.has(topic) ||
        message.length < 5
      ) {
        return send(res, 400, {
          error: 'Please check your name, email, topic and message.'
        });
      }

      const result = db.prepare(`
        INSERT INTO messages
        (name, email, topic, message)
        VALUES (?, ?, ?, ?)
      `).run(name, email, topic, message);

      return send(res, 201, {
        message: 'Your message has been saved. Thank you for contacting the Hub.',
        messageId: Number(result.lastInsertRowid)
      });
    }

    // Admin: retrieve bookings
    if (
      req.method === 'GET' &&
      url.pathname === '/api/admin/bookings'
    ) {
      if (!authorized(req)) {
        return send(res, 401, {
          error: 'Admin access denied. Check your ADMIN_TOKEN configuration.'
        });
      }

      const rows = db.prepare(`
        SELECT
          id,
          event,
          first_name AS firstName,
          last_name AS lastName,
          email,
          attendees,
          notes,
          created_at AS createdAt
        FROM bookings
        ORDER BY id DESC
        LIMIT 200
      `).all();

      return send(res, 200, {
        bookings: rows
      });
    }

    // Admin: retrieve contact messages
    if (
      req.method === 'GET' &&
      url.pathname === '/api/admin/messages'
    ) {
      if (!authorized(req)) {
        return send(res, 401, {
          error: 'Admin access denied. Check your ADMIN_TOKEN configuration.'
        });
      }

      const rows = db.prepare(`
        SELECT
          id,
          name,
          email,
          topic,
          message,
          created_at AS createdAt
        FROM messages
        ORDER BY id DESC
        LIMIT 200
      `).all();

      return send(res, 200, {
        messages: rows
      });
    }

    // Unknown API endpoint
    if (url.pathname.startsWith('/api/')) {
      return send(res, 404, {
        error: 'API endpoint not found'
      });
    }

    // Serve website pages and assets
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, {
        ...securityHeaders(),
        'Allow': 'GET, HEAD'
      });

      return res.end('Method not allowed');
    }

    serveFile(req, res);

  } catch (error) {
    console.error('Request processing error:', error);

    if (!res.headersSent && !res.destroyed) {
      return send(res, 400, {
        error:
          error.message === 'Request too large'
            ? 'Request too large.'
            : 'Unable to process the request. Please try again.'
      });
    }
  }
});

// IMPORTANT: Only ONE server.listen() call.
// Render requires 0.0.0.0 and its assigned PORT.
server.listen(PORT, HOST, () => {
  console.log('======================================');
  console.log('Community Wellbeing Hub is running');
  console.log(`Host: ${HOST}`);
  console.log(`Port: ${PORT}`);
  console.log(`Website root: ${ROOT}`);
  console.log(`Database: ${path.join(DB_DIR, 'wellbeing.db')}`);
  console.log('======================================');

  if (ADMIN_TOKEN === 'change-this-demo-token') {
    console.warn(
      'ADMIN WARNING: Set a private ADMIN_TOKEN environment variable.'
    );
  }

  if (!fs.existsSync(path.join(ROOT, 'index.html'))) {
    console.error('ERROR: index.html was not found in the project root.');
  } else {
    console.log('Homepage file found successfully.');
  }
});

// Graceful shutdown
function shutdown() {
  console.log('Shutting down Wellbeing Hub server...');

  db.close();

  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
