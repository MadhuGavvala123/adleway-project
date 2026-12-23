const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.use(requireAuth);

function buildFileMeta(req, file) {
  const relativeUrl = `/uploads/${file.filename}`;
  return {
    filename: file.filename,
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
  (req, res) => {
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
      const files = multiple.map((f) => buildFileMeta(req, f));
      return res.status(201).json({
        success: true,
        message: `${files.length} image(s) uploaded successfully.`,
        files,
        urls: files.map((f) => f.url),
      });
    }

    const fileMeta = buildFileMeta(req, single);
    return res.status(201).json({
      success: true,
      message: 'Image uploaded successfully.',
      file: fileMeta,
      url: fileMeta.url,
    });
  }
);

module.exports = router;
