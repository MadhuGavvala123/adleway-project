import React, { useEffect, useRef, useState } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import { uploadImage } from '../api/upload/uploadApi';
import { resolveMediaUrl } from '../utils/media';

const ACCEPTED = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export default function ImageUploadField({
  label,
  value,
  onChange,
  hint = 'PNG, JPG, or WebP (max 5 MB)',
  circular = false,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setImgError(false);
  }, [value]);

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    if (!ACCEPTED.includes(file.type)) {
      setError('Please select a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be 5 MB or less.');
      return;
    }

    setUploading(true);
    try {
      const res = await uploadImage(file);
      onChange(res.url);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="field">
      {label && <span className="label">{label}</span>}
      <div className="upload-box">
        {value && !imgError ? (
          <img
            src={resolveMediaUrl(value)}
            alt={label || 'Uploaded preview'}
            className="upload-thumb"
            onError={() => setImgError(true)}
            style={{ borderRadius: circular ? '999px' : '12px' }}
          />
        ) : (
          <div className="upload-thumb-placeholder" style={{ borderRadius: circular ? '999px' : '12px' }}>
            <ImageIcon size={24} />
          </div>
        )}

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              style={{ display: 'none' }}
              onChange={(e) => handleFile(e.target.files && e.target.files[0])}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => inputRef.current && inputRef.current.click()}
              disabled={uploading}
            >
              <UploadCloud size={15} />
              {uploading ? 'Uploading...' : value ? 'Replace Image' : 'Upload Image'}
            </button>

            {value && (
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={() => onChange('')}
              >
                <X size={14} />
                Remove
              </button>
            )}
          </div>
          <div className="hint" style={{ marginTop: 6 }}>
            {hint}
          </div>
          {error && (
            <div className="field-error" style={{ marginTop: 4 }}>
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
