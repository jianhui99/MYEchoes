import { useState, useRef, useEffect } from 'react';
import { TransformWrapper, TransformComponent, type ReactZoomPanPinchRef } from 'react-zoom-pan-pinch';
import { AnimatePresence, motion } from 'framer-motion';
import type { MemoryCard } from '../types';
import { PolaroidCard } from './PolaroidCard';
import { EmptyDesktop } from './EmptyDesktop';

const CANVAS_SIZE = 10000;
const WORLD_CENTER = CANVAS_SIZE / 2;

interface TransformState {
  scale: number;
  positionX: number;
  positionY: number;
}

interface Props {
  cards: MemoryCard[];
  activeCardId: string | null;
  justCreatedId: string | null;
  currentYearMonth: string;
  transformRef: React.MutableRefObject<TransformState>;
  onActivate: (id: string) => void;
  onMove: (id: string, dx: number, dy: number) => void;
  onNewCardLanded: (id: string) => void;
  onRequestCreate: (worldX: number, worldY: number) => void;
  onMonthChange: (id: string, newYearMonth: string) => void;
  onDelete: (id: string) => void;
  onContentChange: (id: string, content: string) => void;
}

export function Canvas({
  cards,
  activeCardId,
  justCreatedId,
  currentYearMonth,
  transformRef,
  onActivate,
  onMove,
  onNewCardLanded,
  onRequestCreate,
  onMonthChange,
  onDelete,
  onContentChange,
}: Props) {
  const [currentScale, setCurrentScale] = useState(1);
  const wrapperRef = useRef<ReactZoomPanPinchRef>(null);

  const initialX = window.innerWidth / 2 - WORLD_CENTER;
  const initialY = window.innerHeight / 2 - WORLD_CENTER;

  useEffect(() => {
    wrapperRef.current?.resetTransform();
  }, [currentYearMonth]);

  const handleDoubleClick = (e: React.MouseEvent) => {
    const { scale, positionX, positionY } = transformRef.current;
    const worldX = (e.clientX - positionX) / scale;
    const worldY = (e.clientY - positionY) / scale;
    onRequestCreate(worldX, worldY);
  };

  return (
    <TransformWrapper
      ref={wrapperRef}
      initialPositionX={initialX}
      initialPositionY={initialY}
      initialScale={1}
      minScale={0.2}
      maxScale={3}
      limitToBounds={false}
      doubleClick={{ disabled: true }}
      onTransformed={(_ref, state) => {
        const { scale, positionX, positionY } = state;
        transformRef.current = { scale, positionX, positionY };
        setCurrentScale(scale);
      }}
    >
      <TransformComponent
        wrapperStyle={{ width: '100vw', height: '100vh' }}
        contentStyle={{ width: `${CANVAS_SIZE}px`, height: `${CANVAS_SIZE}px` }}
      >
        <div
          style={{ width: '100%', height: '100%', position: 'relative' }}
          onDoubleClick={handleDoubleClick}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentYearMonth}
              initial={{ opacity: 0, x: 80, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -80, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              style={{ position: 'absolute', inset: 0 }}
            >
              {cards.length === 0 ? (
                <EmptyDesktop />
              ) : (
                cards.map(card => (
                  <PolaroidCard
                    key={card.id}
                    card={card}
                    isActive={activeCardId === card.id}
                    isNew={justCreatedId === card.id}
                    scale={currentScale}
                    onActivate={onActivate}
                    onMove={onMove}
                    onNewCardLanded={onNewCardLanded}
                    onMonthChange={onMonthChange}
                    onDelete={onDelete}
                    onContentChange={onContentChange}
                  />
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </TransformComponent>
    </TransformWrapper>
  );
}
