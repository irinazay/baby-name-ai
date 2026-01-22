const express = require('express');
const router = express.Router();
const db = require('../db'); // Our database client

// This is a placeholder. You'll add actual queries later.

// GET /api/names?userId=...
router.get('/', async (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  try {
    const result = await db.query(
      'SELECT * FROM saved_names WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching names:', error);
    res.status(500).json({ error: 'Failed to retrieve names.' });
  }
});

// POST /api/names
router.post('/', async (req, res) => {
  const { userId, name, gender, origin, meaning, explanation } = req.body;

  if (!userId || !name) {
    return res.status(400).json({ error: 'User ID and Name are required' });
  }

  try {
    // Check if name already exists for this user to prevent duplicates
    const check = await db.query(
      'SELECT id FROM saved_names WHERE user_id = $1 AND name = $2',
      [userId, name]
    );

    if (check.rows.length > 0) {
      return res.status(200).json({ message: 'Name already saved' });
    }

    const result = await db.query(
      `INSERT INTO saved_names (user_id, name, gender, origin, meaning, explanation)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [userId, name, gender, origin, meaning, explanation]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error saving name:', error);
    res.status(500).json({ error: 'Failed to save name.' });
  }
});

// DELETE /api/names/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const userId = req.query.userId || (req.body && req.body.userId);

  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  try {
    const result = await db.query(
      'DELETE FROM saved_names WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Name not found or unauthorized.' });
    }

    res.json({ message: 'Name deleted successfully', id: result.rows[0].id });
  } catch (error) {
    console.error('Error deleting name:', error);
    res.status(500).json({ error: 'Failed to delete name.' });
  }
});

module.exports = router;