require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/auth');
const itemsRoutes = require('./routes/items');

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

// ensure upload folders exist
const UPLOADS = path.join(__dirname, 'uploads');
['profiles','proofs','items'].forEach(dir => {
  const p = path.join(UPLOADS, dir);
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

// serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemsRoutes);

// connect and start
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
.then(() => {
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})
.catch(err => {
  console.error('MongoDB connection error:', err);
});
