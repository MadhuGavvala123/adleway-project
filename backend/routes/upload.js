const fs = require('fs');
const express = require('express');
const mongoose = require('mongoose');
const UploadedFile = require('../models/UploadedFile');
const { requireAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.get('/file/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }
    const doc = await UploadedFile.findById(req.params.id).lean();
    if (!doc || !doc.data) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }
    res.set('Content-Type', doc.mime_type || 'image/png');
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    const buf = doc.data.buffer ? Buffer.from(doc.data.buffer) : Buffer.from(doc.data);
    return res.send(buf);
  } catch (err) {
    return next(err);
  }
});

router.use(requireAuth);

async function persistFileToDb(req, file) {
  const fileBuffer = fs.readFileSync(file.path);
  const saved = await UploadedFile.create({
    filename: file.originalname || file.filename,
    mime_type: file.mimetype,
    size: file.size,
    data: fileBuffer,
    uploaded_by: req.user ? req.user._id : null,
  });

  const relativeUrl = `/api/upload/file/${saved._id}`;
  return {
    id: saved._id,
    filename: saved.filename,
    original_name: file.originalname,
    mime_type: file.mimetype,
    size: file.size,
    url: relativeUrl,
    absolute_url: `${req.protocol}://${req.get('host')}${relativeUrl}`,
  };
}

router.post(
  '/',
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'file', maxCount: 1 },
    { name: 'images', maxCount: 10 },
  ]),
  async (req, res, next) => {
    try {
      const filesObj = req.files || {};
      const single = (filesObj.image && filesObj.image[0]) || (filesObj.file && filesObj.file[0]);
      const multiple = filesObj.images || [];

      if (!single && multiple.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No image file provided. Send PNG, JPG, or WebP under field "image" or "images".',
        });
      }

      if (multiple.length > 0 && !single) {
        const files = await Promise.all(multiple.map((f) => persistFileToDb(req, f)));
        return res.status(201).json({
          success: true,
          message: `${files.length} image(s) uploaded successfully.`,
          files,
          urls: files.map((f) => f.url),
        });
      }

      const fileMeta = await persistFileToDb(req, single);
      return res.status(201).json({
        success: true,
        message: 'Image uploaded successfully.',
        file: fileMeta,
        url: fileMeta.url,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
