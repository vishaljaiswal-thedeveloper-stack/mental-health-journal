require('dotenv').config();
const mongoose = require('mongoose');

console.log('Connecting to:', process.env.MONGO_URI);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Local MongoDB Connected!');
    process.exit(0);
  })
  .catch(err => {
    console.log('❌ Failed:', err.message);
    process.exit(1);
  });