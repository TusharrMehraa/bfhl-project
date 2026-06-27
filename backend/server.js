/**
 * server.js
 *
 * Chitkara Full Stack Engineering Challenge - Backend
 *
 * POST /bfhl
 *   Request:  { "data": ["A->B", "A->C", "B->D"] }
 *   Response: { user_id, email_id, college_roll_number, hierarchies,
 *               invalid_entries, duplicate_edges, summary }
 *
 * GET /bfhl and GET / are provided as simple health checks so the hosting
 * provider's default health probe (and curious evaluators) get a 200 instead
 * of a 404.
 */

const express = require('express');
const cors = require('cors');
const { processBfhl } = require('./processBfhl');

const app = express();
const PORT = process.env.PORT || 3000;

// Evaluator calls this API from a different origin, so CORS must be wide open.
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const IDENTITY = {
  user_id: 'tusharmehra_29032005',
  email_id: 'tushar4820.be23@chitkara.edu.in',
  college_roll_number: '2310994820',
};

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'BFHL API is running. POST your data to /bfhl.' });
});

app.get('/bfhl', (req, res) => {
  res.json({ status: 'ok', message: 'Send a POST request with { "data": [...] } to use this endpoint.' });
});

app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body || {};

    if (!Array.isArray(data)) {
      return res.status(400).json({
        ...IDENTITY,
        error: '"data" must be an array of strings, e.g. { "data": ["A->B", "A->C"] }',
      });
    }

    const result = processBfhl(data);

    return res.status(200).json({
      ...IDENTITY,
      ...result,
    });
  } catch (err) {
    // Defensive catch-all: malformed bodies, unexpected input shapes, etc.
    console.error('Error processing /bfhl request:', err);
    return res.status(500).json({
      ...IDENTITY,
      error: 'Internal server error while processing the request.',
    });
  }
});

// Generic 404 for anything else, kept simple and JSON for consistency.
app.use((req, res) => {
  res.status(404).json({ error: `Cannot ${req.method} ${req.path}` });
});

app.listen(PORT, () => {
  console.log(`BFHL API listening on port ${PORT}`);
  console.log(`POST http://localhost:${PORT}/bfhl`);
});

module.exports = app;
