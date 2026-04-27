const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Use absolute path from project root to avoid CWD-relative issues
const UPLOAD_ROOT = path.resolve(__dirname, '../../uploads');

const CV_DIR    = path.join(UPLOAD_ROOT, 'cvs');
const AVATAR_DIR = path.join(UPLOAD_ROOT, 'avatars');

// Ensure upload directories exist
[CV_DIR, AVATAR_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ─── Allowed extensions ───────────────────────────────────────────────────────
const ALLOWED_CV_EXTS     = new Set(['.pdf']);
const ALLOWED_AVATAR_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']); // SVG excluded — XSS risk

// ─── CV Storage ───────────────────────────────────────────────────────────────
const cvStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, CV_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `cv_${req.user._id}_${Date.now()}${ext}`);
  },
});

const cvFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.mimetype === 'application/pdf' && ALLOWED_CV_EXTS.has(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed for CV upload'), false);
  }
};

// ─── Avatar Storage ───────────────────────────────────────────────────────────
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, AVATAR_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `avatar_${req.user._id}_${Date.now()}${ext}`);
  },
});

const avatarFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mimeOk = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
  if (mimeOk && ALLOWED_AVATAR_EXTS.has(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, or WEBP images are allowed for avatar'), false);
  }
};

// ─── Exported multer instances ────────────────────────────────────────────────
const uploadCV = multer({
  storage: cvStorage,
  fileFilter: cvFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter: avatarFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

module.exports = { uploadCV, uploadAvatar };
