import { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { MemoryCard } from '../types';
import { breathParamsFromId } from '../utils';

const CARD_W = 280;
const CARD_H = 340;

interface Props {
  card: MemoryCard;
  isActive: boolean;
  isNew: boolean;
  scale: number;
  onActivate: (id: string) => void;
  onMove: (id: string, dx: number, dy: number) => void;
  onNewCardLanded: (id: string) => void;
  onMonthChange: (id: string, newYearMonth: string) => void;
  onDelete: (id: string) => void;
  onContentChange: (id: string, content: string) => void;
}

type PendingAction =
  | { type: 'monthChange'; newYm: string }
  | { type: 'delete' };

export function PolaroidCard({
  card, isActive, isNew, scale,
  onActivate, onMove, onNewCardLanded,
  onMonthChange, onDelete, onContentChange,
}: Props) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isExiting, setIsExiting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [editContent, setEditContent] = useState(card.content);
  const dragStart = useRef<{ px: number; py: number } | null>(null);
  const hasMoved = useRef(false);
  const pendingAction = useRef<PendingAction | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { duration, delay, amp } = useMemo(() => breathParamsFromId(card.id), [card.id]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => e.stopPropagation();
    el.addEventListener('wheel', handler, { passive: true });
    return () => el.removeEventListener('wheel', handler);
  }, []);

  useEffect(() => {
    if (!isEditing) setEditContent(card.content);
  }, [card.content, isEditing]);

  // Cancel confirm-delete if card is flipped back to front
  useEffect(() => {
    if (!isFlipped) setIsConfirmingDelete(false);
  }, [isFlipped]);

  const stop = useCallback((e: React.SyntheticEvent) => {
    e.stopPropagation();
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    dragStart.current = { px: e.clientX, py: e.clientY };
    hasMoved.current = false;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    onActivate(card.id);
  }, [card.id, onActivate]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.px;
    const dy = e.clientY - dragStart.current.py;
    if (Math.hypot(dx, dy) > 5) {
      hasMoved.current = true;
      setIsDragging(true);
      setDragOffset({ x: dx / scale, y: dy / scale });
    }
  }, [scale]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.px;
    const dy = e.clientY - dragStart.current.py;
    dragStart.current = null;

    if (!hasMoved.current) {
      setIsFlipped(f => !f);
    } else {
      onMove(card.id, dx / scale, dy / scale);
      setDragOffset({ x: 0, y: 0 });
      setIsDragging(false);
    }
  }, [card.id, scale, onMove]);

  const handlePointerCancel = useCallback(() => {
    if (!dragStart.current) return;
    dragStart.current = null;
    if (hasMoved.current) {
      onMove(card.id, dragOffset.x, dragOffset.y);
      setDragOffset({ x: 0, y: 0 });
      setIsDragging(false);
    }
  }, [card.id, dragOffset, onMove]);

  const handleMonthInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newYm = e.target.value;
    if (!newYm || newYm === card.yearMonth) return;
    pendingAction.current = { type: 'monthChange', newYm };
    setIsExiting(true);
  }, [card.yearMonth]);

  const handleDeleteClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsConfirmingDelete(true);
  }, []);

  const handleConfirmDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    pendingAction.current = { type: 'delete' };
    setIsExiting(true);
  }, []);

  const handleCancelDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsConfirmingDelete(false);
  }, []);

  const handleEditClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
    setIsConfirmingDelete(false);
    setTimeout(() => {
      const ta = textareaRef.current;
      if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
    }, 0);
  }, []);

  const commitEdit = useCallback(() => {
    if (editContent !== card.content) {
      onContentChange(card.id, editContent);
    }
    setIsEditing(false);
  }, [card.id, card.content, editContent, onContentChange]);

  const handleSaveClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    commitEdit();
  }, [commitEdit]);

  const baseLeft = card.position.x - CARD_W / 2 + dragOffset.x;
  const baseTop = card.position.y - CARD_H / 2 + dragOffset.y;

  const shadowBase = isActive
    ? '0 28px 70px rgba(0,0,0,0.75), 0 8px 20px rgba(0,0,0,0.4)'
    : '0 8px 28px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.3)';

  const iconBtn = (color: string, size = 16): React.CSSProperties => ({
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: `${size}px`,
    lineHeight: 1,
    padding: '2px 4px',
    color,
    transition: 'opacity 0.15s',
  });

  return (
    <motion.div
      initial={isNew ? { scale: 0.55, y: -90, opacity: 0 } : false}
      animate={
        isExiting
          ? { opacity: 0, x: -160, scale: 0.82 }
          : isNew
          ? { scale: 1, y: 0, opacity: 1 }
          : { y: [0, -amp, 0, amp, 0] }
      }
      transition={
        isExiting
          ? { duration: 0.35, ease: 'easeIn' }
          : isNew
          ? { type: 'spring', stiffness: 210, damping: 20, opacity: { duration: 0.35 } }
          : { duration, repeat: Infinity, ease: 'easeInOut', delay }
      }
      whileHover={!isDragging && !isExiting ? { y: -10, scale: 1.025 } : undefined}
      onAnimationComplete={() => {
        if (isNew) onNewCardLanded(card.id);
        if (isExiting && pendingAction.current) {
          const action = pendingAction.current;
          if (action.type === 'monthChange') onMonthChange(card.id, action.newYm);
          else onDelete(card.id);
        }
      }}
      style={{
        position: 'absolute',
        left: baseLeft,
        top: baseTop,
        rotate: card.rotation,
        zIndex: isActive || isFlipped ? 999 : 1,
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        willChange: 'transform',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      <div style={{ perspective: '1200px' }}>
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          style={{
            transformStyle: 'preserve-3d',
            width: CARD_W,
            height: CARD_H,
            position: 'relative',
            boxShadow: shadowBase,
          }}
        >
          {/* Front face */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              background: '#fff',
              borderRadius: '2px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{ flex: 1, margin: '16px 16px 0', overflow: 'hidden', lineHeight: 0 }}>
              <img
                src={card.imageData}
                alt=""
                draggable={false}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  filter: 'saturate(0.88) contrast(1.05)',
                }}
              />
            </div>
            <div style={{ height: 48 }} />
          </div>

          {/* Back face */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              background: '#FDFBF7',
              borderRadius: '2px',
              padding: '22px 22px 18px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Action bar */}
            <div
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
              onPointerDown={stop}
            >
              {isConfirmingDelete ? (
                <>
                  <span style={{
                    fontFamily: '"Caveat", cursive',
                    fontSize: '12px',
                    color: 'rgba(180,60,60,0.7)',
                    marginRight: 4,
                  }}>
                    确认删除?
                  </span>
                  <button
                    onClick={handleConfirmDelete}
                    style={iconBtn('rgba(180,60,60,0.8)', 14)}
                    title="确认"
                  >
                    ✓
                  </button>
                  <button
                    onClick={handleCancelDelete}
                    style={iconBtn('rgba(100,100,100,0.6)', 16)}
                    title="取消"
                  >
                    ✗
                  </button>
                </>
              ) : (
                <>
                  {/* Edit / Save toggle */}
                  <button
                    onClick={isEditing ? handleSaveClick : handleEditClick}
                    style={{
                      ...iconBtn(
                        isEditing ? 'rgba(60,140,200,0.85)' : 'rgba(15, 73, 138, 0.45)',
                        14,
                      ),
                      fontWeight: isEditing ? 700 : 400,
                    }}
                    title={isEditing ? '保存' : '编辑'}
                  >
                    {isEditing ? '✓' : '✎'}
                  </button>
                  <button
                    onClick={handleDeleteClick}
                    style={iconBtn('rgba(180,80,80,0.45)', 18)}
                    title="删除"
                  >
                    ×
                  </button>
                </>
              )}
            </div>

            {/* Content textarea - only stop propagation when editing so read-only clicks bubble up and flip the card */}
            <textarea
              ref={textareaRef}
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              onBlur={commitEdit}
              onPointerDown={isEditing ? stop : undefined}
              onClick={isEditing ? stop : undefined}
              readOnly={!isEditing}
              placeholder="写点什么..."
              style={{
                fontFamily: '"Caveat", KaiTi, STKaiti, cursive',
                fontSize: '21px',
                lineHeight: 1.65,
                color: '#2a1e1e',
                background: 'transparent',
                border: 'none',
                borderBottom: isEditing ? '1px solid rgba(60,140,200,0.25)' : 'none',
                outline: 'none',
                resize: 'none',
                flex: 1,
                wordBreak: 'break-word',
                padding: 0,
                margin: '18px 0 0',
                overflowY: 'auto',
                cursor: isEditing ? 'text' : 'default',
                userSelect: isEditing ? 'text' : 'none',
                WebkitUserSelect: isEditing ? 'text' : 'none',
                caretColor: isEditing ? 'auto' : 'transparent',
                width: '100%',
              }}
            />

            {/* Month re-order */}
            <div
              style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 3 }}
              onPointerDown={stop}
            >
              <p style={{
                fontFamily: '"Caveat", cursive',
                fontSize: '11px',
                color: '#c8b49a',
                margin: 0,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}>
                移至月份
              </p>
              <input
                type="month"
                defaultValue={card.yearMonth}
                onChange={handleMonthInput}
                onClick={stop}
                style={{
                  fontFamily: '"Caveat", cursive',
                  fontSize: '14px',
                  color: '#b09880',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid rgba(176,152,128,0.3)',
                  outline: 'none',
                  padding: '2px 0',
                  cursor: 'text',
                  width: '100%',
                  letterSpacing: '0.02em',
                }}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
