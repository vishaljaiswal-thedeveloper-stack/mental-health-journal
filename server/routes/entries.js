const express        = require('express');
const router         = express.Router();
const Entry          = require('../models/Entry');
const auth           = require('../middleware/auth');
const { encrypt, decrypt } = require('../utils/encrypt');

// POST — save entry with encrypted content
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, mood, sentiment, triggers } = req.body;
    const entry = new Entry({
      userId:    req.userId,
      title,
      content:   encrypt(content),   // 🔐 encrypted
      mood,
      sentiment,
      triggers:  triggers || [],
    });
    await entry.save();

    // Return decrypted for immediate display
    res.status(201).json({ ...entry.toObject(), content });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// GET — return all entries with decrypted content
router.get('/', auth, async (req, res) => {
  try {
    const entries = await Entry.find({ userId: req.userId }).sort({ date: -1 });
    const decrypted = entries.map(e => ({
      ...e.toObject(),
      content: decrypt(e.content)    // 🔓 decrypted on read
    }));
    res.json(decrypted);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE
router.delete('/:id', auth, async (req, res) => {
  try {
    await Entry.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;