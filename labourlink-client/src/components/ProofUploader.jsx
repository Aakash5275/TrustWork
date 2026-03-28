import { useState, useRef } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase/config';
// Inline icons — no lucide-react required
const UploadIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/></svg>;
const CameraIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>;
const CheckCircleIcon = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
import LoadingSpinner from './LoadingSpinner';

function SingleUploader({ label, value, onChange, path }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(value || null);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const storageRef = ref(storage, `${path}/${Date.now()}.${ext}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setPreview(url);
      onChange(url);
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex-1">
      <p className="label">{label}</p>
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        className={`relative h-36 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all duration-200 overflow-hidden ${
          preview
            ? 'border-success/50 bg-success/5'
            : 'border-card-border hover:border-accent/50 bg-dark-2'
        }`}
      >
        {uploading ? (
          <LoadingSpinner size="md" text="Uploading…" />
        ) : preview ? (
          <>
            <img src={preview} alt={label} className="absolute inset-0 w-full h-full object-cover opacity-60" />
            <div className="relative z-10 flex flex-col items-center gap-2">
              <CheckCircleIcon />
              <span className="text-success text-xs font-heading font-semibold">Uploaded</span>
            </div>
          </>
        ) : (
          <>
            <UploadIcon />
            <span className="text-text-muted text-xs font-body text-center px-4">
              Click to upload<br />{label}
            </span>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>
    </div>
  );
}

/**
 * Side-by-side Before/After photo uploader.
 */
export default function ProofUploader({ beforeURL, afterURL, onBeforeChange, onAfterChange, jobId }) {
  const basePath = `proofs/${jobId || 'general'}`;

  return (
    <div>
      <p className="label mb-3">📸 Work Proof (Before & After)</p>
      <div className="flex gap-4">
        <SingleUploader
          label="Before"
          value={beforeURL}
          onChange={onBeforeChange}
          path={`${basePath}/before`}
        />
        <SingleUploader
          label="After"
          value={afterURL}
          onChange={onAfterChange}
          path={`${basePath}/after`}
        />
      </div>
    </div>
  );
}

/**
 * Gallery uploader — for worker work gallery.
 */
export function GalleryUploader({ images = [], onAdd, path = 'gallery' }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const storageRef = ref(storage, `${path}/${Date.now()}.${ext}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      onAdd(url);
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {images.map((url, i) => (
          <img
            key={i}
            src={url}
            alt={`Gallery ${i + 1}`}
            className="aspect-square object-cover rounded-xl border border-card-border"
          />
        ))}
        <button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="aspect-square rounded-xl border-2 border-dashed border-card-border hover:border-accent/50 flex flex-col items-center justify-center bg-dark-2 transition-all"
        >
          {uploading ? <LoadingSpinner size="sm" /> : <CameraIcon />}
          <span className="text-xs text-text-muted mt-1">Add</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  );
}
