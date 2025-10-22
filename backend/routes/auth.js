const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const User = require('../models/User');
const OTP = require('../models/OTP');
require('dotenv').config();

// upload dirs
const UPLOADS_ROOT = path.join(__dirname, '..', 'uploads');
const PROFILE_DIR = path.join(UPLOADS_ROOT, 'profiles');
const PROOFS_DIR = path.join(UPLOADS_ROOT, 'proofs');
[UPLOADS_ROOT, PROFILE_DIR, PROOFS_DIR].forEach(d => { if(!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

// multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'profilePic') cb(null, PROFILE_DIR);
    else if (file.fieldname === 'addressProof') cb(null, PROOFS_DIR);
    else cb(null, UPLOADS_ROOT);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random()*1e9) + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// nodemailer transport
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

async function sendOtpEmail(toEmail, code){
  const mailOptions = {
    from: process.env.FROM_EMAIL,
    to: toEmail,
    subject: 'Your OLXClone verification code',
    text: `Your code is ${code}. It expires in 30 seconds.`,
    html: `<p>Your code is <strong>${code}</strong>. It expires in <strong>30 seconds</strong>.</p>`
  };
  return transporter.sendMail(mailOptions);
}

// send OTP
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ msg: 'Email required' });
    const code = (Math.floor(100000 + Math.random()*900000)).toString();
    const expiresAt = new Date(Date.now() + 30*1000);
    await OTP.deleteMany({ email });
    await OTP.create({ email, code, expiresAt });
    await sendOtpEmail(email, code);
    res.json({ msg: 'OTP sent' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error sending OTP' });
  }
});

// verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ msg: 'Email and code required' });
    const otpDoc = await OTP.findOne({ email, code });
    if (!otpDoc) return res.status(400).json({ msg: 'Invalid OTP' });
    if (otpDoc.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpDoc._id });
      return res.status(400).json({ msg: 'OTP expired' });
    }
    await OTP.deleteOne({ _id: otpDoc._id });
    res.json({ msg: 'OTP verified' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error verifying OTP' });
  }
});

// register
router.post('/register', upload.fields([{ name: 'profilePic', maxCount: 1 }, { name: 'addressProof', maxCount: 1 }]), async (req, res) => {
  try {
    const { fullName, email, password, mobile, address } = req.body;
    if (!fullName || !email || !password || !mobile) return res.status(400).json({ msg: 'Missing fields' });

    const exists = await User.findOne({ $or: [{ email }, { mobile }] });
    if (exists) return res.status(400).json({ msg: 'User already exists with that email or mobile' });

    let profilePicUrl = '';
    let addressProofUrl = '';
    if (req.files) {
      if (req.files.profilePic && req.files.profilePic[0]) profilePicUrl = `/uploads/profiles/${req.files.profilePic[0].filename}`;
      if (req.files.addressProof && req.files.addressProof[0]) addressProofUrl = `/uploads/proofs/${req.files.addressProof[0].filename}`;
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const user = new User({
      fullName, email, password: hash, mobile, address,
      addressProof: addressProofUrl, profilePic: profilePicUrl
    });
    await user.save();

    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id: user.id, fullName: user.fullName, email: user.email, mobile: user.mobile, profilePic: user.profilePic } });
  } catch (err) {
    console.error('register err', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// login
router.post('/login', async (req, res) => {
  try {
    const { login, password } = req.body;
    if (!login || !password) return res.status(400).json({ msg: 'Missing fields' });

    const user = await User.findOne({ $or: [{ email: login }, { mobile: login }] });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: 'Invalid credentials' });

    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id: user.id, fullName: user.fullName, email: user.email, mobile: user.mobile, profilePic: user.profilePic } });
  } catch (err) {
    console.error('login err', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// get current user
router.get('/me', require('../middleware/auth'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password').populate('favourites');
    if (!user) return res.status(404).json({ msg: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('me err', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// update profile (allows profilePic update)
router.put('/me', require('../middleware/auth'), upload.single('profilePic'), async (req, res) => {
  try {
    const { fullName, address, mobile } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    if (fullName) user.fullName = fullName;
    if (address) user.address = address;
    if (mobile) user.mobile = mobile;

    if (req.file) {
      // delete old file (best effort)
      if (user.profilePic && user.profilePic.startsWith('/uploads')) {
        try {
          const full = path.join(__dirname, '..', user.profilePic);
          if (fs.existsSync(full)) fs.unlinkSync(full);
        } catch (e) {}
      }
      user.profilePic = `/uploads/profiles/${req.file.filename}`;
    }

    await user.save();
    res.json({ user: { id: user.id, fullName: user.fullName, email: user.email, mobile: user.mobile, profilePic: user.profilePic } });
  } catch (err) {
    console.error('update me err', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
