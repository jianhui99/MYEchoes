import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { compressImage } from '../utils';

interface Props {
  onSave: (data: { imageData: string; content: string }) => void;
  onClose: () => void;
}

export function CreateModal({ onSave, onClose }: Props) {
  const [imageData, setImageData] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    if (file.size > 3 * 1024 * 1024 * 10) {
      alert('图片过大，请上传 30MB 以内的图片。');
      return;
    }
    setLoading(true);
    try {
      const compressed = await compressImage(file);
      setImageData(compressed);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleSave = () => {
    if (!imageData) return;
    onSave({ imageData, content });
  };

  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
        }}
        onClick={onClose}
      >
        <motion.div
          key="modal"
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          onClick={e => e.stopPropagation()}
          style={{
            background: '#18181f',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px',
            padding: '28px',
            width: '420px',
            maxWidth: 'calc(100vw - 40px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: 600,
              color: '#e8e8f0',
              letterSpacing: '-0.01em',
            }}
          >
            新增记忆
          </h2>

          {/* Image upload zone */}
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            style={{
              height: '200px',
              borderRadius: '10px',
              border: `2px dashed ${dragOver ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.12)'}`,
              background: dragOver ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)',
              cursor: 'pointer',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'border-color 0.2s, background 0.2s',
              position: 'relative',
            }}
          >
            {loading && (
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>处理中…</span>
            )}
            {!loading && imageData && (
              <img
                src={imageData}
                alt="preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            )}
            {!loading && !imageData && (
              <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px', opacity: 0.3 }}>+</div>
                <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.35)' }}>
                  点击或拖拽上传照片
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
                  JPG / PNG / WEBP · 最长边 1200px
                </p>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleInputChange}
              style={{ display: 'none' }}
            />
          </div>

          {/* Text area */}
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="写点什么…"
            rows={3}
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              color: '#d8d8e8',
              fontSize: '15px',
              fontFamily: '"Caveat", KaiTi, STKaiti, cursive',
              lineHeight: 1.6,
              padding: '12px 14px',
              resize: 'vertical',
              outline: 'none',
              width: '100%',
              boxSizing: 'border-box',
            }}
          />

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: 'rgba(255,255,255,0.45)',
                cursor: 'pointer',
                fontSize: '14px',
                padding: '9px 18px',
              }}
            >
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={!imageData || loading}
              style={{
                background: imageData ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.15)',
                border: 'none',
                borderRadius: '8px',
                color: imageData ? '#111' : 'rgba(255,255,255,0.3)',
                cursor: imageData ? 'pointer' : 'not-allowed',
                fontSize: '14px',
                fontWeight: 600,
                padding: '9px 22px',
                transition: 'background 0.2s, color 0.2s',
              }}
            >
              保存记忆
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
