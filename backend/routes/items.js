const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const Item = require('../models/Item');
const User = require('../models/User');
const auth = require('../middleware/auth');

const UPLOADS_ROOT = path.join(__dirname, '..', 'uploads');
const ITEMS_DIR = path.join(UPLOADS_ROOT, 'items');
if (!fs.existsSync(ITEMS_DIR)) fs.mkdirSync(ITEMS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, ITEMS_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random()*1e9) + path.extname(file.originalname))
});
const upload = multer({ storage });

// create item
router.post('/', auth, upload.array('images', 6), async (req, res) => {
  try {
    const { title, description, price, category, location, images: imagesBody } = req.body;
    let images = [];
    if (imagesBody) {
      try {
        const parsed = typeof imagesBody === 'string' ? JSON.parse(imagesBody) : imagesBody;
        if (Array.isArray(parsed)) images = images.concat(parsed);
      } catch (e) {}
    }
    if (req.files && req.files.length) {
      const uploaded = req.files.map(f => `/uploads/items/${f.filename}`);
      images = images.concat(uploaded);
    }

    const item = new Item({ title, description, price: Number(price), images, category, location, seller: req.user.id });
    await item.save();
    const populated = await Item.findById(item._id).populate('seller','fullName profilePic');
    res.json(populated);
  } catch (err) {
    console.error('create item err', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// list items (search & pagination)
router.get('/', async (req, res) => {
  try {
    const { q = '', page = 1, limit = 20 } = req.query;
    const p = Math.max(1, parseInt(page));
    const l = Math.max(1, Math.min(100, parseInt(limit)));
    let items, total;
    if (q && q.trim()) {
      items = await Item.find({ $text: { $search: q } }, { score: { $meta: "textScore" } })
        .sort({ score: { $meta: "textScore" }, createdAt: -1 })
        .skip((p-1)*l).limit(l).populate('seller','fullName profilePic');
      total = await Item.countDocuments({ $text: { $search: q } });
    } else {
      items = await Item.find().sort({ createdAt: -1 }).skip((p-1)*l).limit(l).populate('seller','fullName profilePic');
      total = await Item.countDocuments();
    }
    res.json({ items, total, page: p, limit: l });
  } catch (err) {
    console.error('list err', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// suggest
router.get('/suggest', async (req, res) => {
  try {
    const q = req.query.q || '';
    if (!q) return res.json([]);
    const re = new RegExp(q.split(/\s+/).join('|'), 'i');
    const items = await Item.find({ title: { $regex: re } }).sort({ createdAt: -1 }).limit(8).select('title images price location');
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// get single item
router.get('/:id', async (req, res) => {
  try {
    const it = await Item.findById(req.params.id).populate('seller','fullName email mobile profilePic address');
    if (!it) return res.status(404).json({ msg: 'Item not found' });
    res.json(it);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// get my posts
router.get('/user/mine', auth, async (req, res) => {
  try {
    const items = await Item.find({ seller: req.user.id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// update item (edit)
router.put('/:id', auth, upload.array('images', 6), async (req, res) => {
  try {
    const it = await Item.findById(req.params.id);
    if (!it) return res.status(404).json({ msg: 'Item not found' });
    if (it.seller.toString() !== req.user.id) return res.status(403).json({ msg: 'Not allowed' });

    const { title, description, price, category, location } = req.body;
    if (title) it.title = title;
    if (description) it.description = description;
    if (price) it.price = Number(price);
    if (category) it.category = category;
    if (location) it.location = location;

    // new files appended
    if (req.files && req.files.length) {
      const uploaded = req.files.map(f => `/uploads/items/${f.filename}`);
      it.images = it.images.concat(uploaded);
    }

    await it.save();
    const populated = await Item.findById(it._id).populate('seller','fullName profilePic');
    res.json(populated);
  } catch (err) {
    console.error('update item err', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// delete item
router.delete('/:id', auth, async (req, res) => {
  try {
    const it = await Item.findById(req.params.id);
    if (!it) return res.status(404).json({ msg: 'Item not found' });
    if (it.seller.toString() !== req.user.id) return res.status(403).json({ msg: 'Not allowed' });

    if (it.images && it.images.length) {
      it.images.forEach(img => {
        try {
          const full = path.join(__dirname, '..', img);
          if (fs.existsSync(full)) fs.unlinkSync(full);
        } catch (e) {}
      });
    }
    await it.deleteOne();
    res.json({ msg: 'Item deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// toggle favourite
router.post('/:id/favourite', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const itemId = req.params.id;
    const idx = user.favourites.findIndex(f => f.toString() === itemId);
    if (idx === -1) user.favourites.push(itemId);
    else user.favourites.splice(idx,1);
    await user.save();
    await user.populate({ path: 'favourites', populate: { path: 'seller', select: 'fullName profilePic' } });
    res.json({ favourites: user.favourites });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// get favourites
router.get('/favourites/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({ path: 'favourites', populate: { path: 'seller', select: 'fullName profilePic' } });
    res.json({ favourites: user.favourites || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
