import express from 'express';
import multer from 'multer';
import { parseResume } from '../utils/resumeParser.js';

const router = express.Router();

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF and DOCX are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

router.post('/upload-resume', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const result = await parseResume(req.file);

    res.json(result);
  } catch (error) {
    console.error('Resume parsing error:', error);

    if (error.message.includes('File too large')) {
      return res.status(400).json({ error: 'File size exceeds 5MB limit' });
    }

    res.status(500).json({
      error: error.message || 'Failed to parse resume'
    });
  }
});

export default router;