const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
  userId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:   { type: String, required: true },
  content: { type: String, required: true },
  mood:    { type: String },
  date:    { type: Date, default: Date.now },
  sentiment: { label: String, score: Number },
  triggers: [{ type: String }]       // anxiety/stress triggers detected
});

module.exports = mongoose.model('Entry', entrySchema);