const mongoose = require('mongoose');

const uploadedFileSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true, trim: true },
    mime_type: { type: String, required: true, trim: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
    uploaded_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    collection: 'uploaded_files',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

module.exports = mongoose.model('UploadedFile', uploadedFileSchema);
