import { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { v4 as uuidv4 } from 'uuid';
import { db } from './db';
import { usePeriod } from './context/PeriodContext';
import { useMonthlyCards, useAvailableMonths } from './hooks/useMonthlyCards';
import { generateNoiseCss } from './utils';
import { Canvas } from './components/Canvas';
import { CreateModal } from './components/CreateModal';
import { TemporalNavigator } from './components/TemporalNavigator';

const WORLD_CENTER = 5000;

interface TransformState {
  scale: number;
  positionX: number;
  positionY: number;
}

export function App() {
  const { currentYearMonth, setCurrentYearMonth } = usePeriod();
  const [cards, setCards] = useMonthlyCards(currentYearMonth);
  const [availableMonths, refreshMonths] = useAvailableMonths(currentYearMonth);

  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [justCreatedId, setJustCreatedId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [spawnPos, setSpawnPos] = useState({ x: WORLD_CENTER, y: WORLD_CENTER });

  const transformRef = useRef<TransformState>({
    scale: 1,
    positionX: window.innerWidth / 2 - WORLD_CENTER,
    positionY: window.innerHeight / 2 - WORLD_CENTER,
  });

  useEffect(() => {
    const noiseUrl = generateNoiseCss();
    document.documentElement.style.setProperty('--noise-url', `url(${noiseUrl})`);
  }, []);

  const handleRequestCreate = useCallback((worldX: number, worldY: number) => {
    setSpawnPos({ x: worldX, y: worldY });
    setShowModal(true);
  }, []);

  const handleAddClick = useCallback(() => {
    const { scale, positionX, positionY } = transformRef.current;
    const worldX = (window.innerWidth / 2 - positionX) / scale;
    const worldY = (window.innerHeight / 2 - positionY) / scale;
    handleRequestCreate(worldX, worldY);
  }, [handleRequestCreate]);

  const handleSave = useCallback(
    async (data: { imageData: string; content: string }) => {
      const rand = (n: number) => (Math.random() - 0.5) * 2 * n;
      const createdAt = Date.now();
      const newCard = {
        id: uuidv4(),
        imageData: data.imageData,
        content: data.content,
        createdAt,
        yearMonth: currentYearMonth,
        position: {
          x: spawnPos.x + rand(150),
          y: spawnPos.y + rand(150),
        },
        rotation: rand(8),
      };
      await db.cards.add(newCard);
      setCards(prev => [...prev, newCard]);
      setJustCreatedId(newCard.id);
      setActiveCardId(newCard.id);
      setShowModal(false);
      refreshMonths();
    },
    [spawnPos, currentYearMonth, setCards, refreshMonths],
  );

  const handleActivate = useCallback((id: string) => {
    setActiveCardId(id);
  }, []);

  const handleMove = useCallback(
    async (id: string, dx: number, dy: number) => {
      setCards(prev =>
        prev.map(c =>
          c.id === id
            ? { ...c, position: { x: c.position.x + dx, y: c.position.y + dy } }
            : c,
        ),
      );
      const card = await db.cards.get(id);
      if (!card) return;
      await db.cards.update(id, {
        position: { x: card.position.x + dx, y: card.position.y + dy },
      });
    },
    [setCards],
  );

  const handleNewCardLanded = useCallback((id: string) => {
    setJustCreatedId(prev => (prev === id ? null : prev));
  }, []);

  const handleMonthChange = useCallback(
    async (id: string, newYearMonth: string) => {
      await db.cards.update(id, { yearMonth: newYearMonth });
      setCards(prev => prev.filter(c => c.id !== id));
      refreshMonths();
    },
    [setCards, refreshMonths],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      await db.cards.delete(id);
      setCards(prev => prev.filter(c => c.id !== id));
      refreshMonths();
    },
    [setCards, refreshMonths],
  );

  const handleContentChange = useCallback(
    async (id: string, content: string) => {
      await db.cards.update(id, { content });
      setCards(prev => prev.map(c => (c.id === id ? { ...c, content } : c)));
    },
    [setCards],
  );

  return (
    <div
      className="app-root"
      onClick={() => setActiveCardId(null)}
    >
      <Canvas
        cards={cards}
        activeCardId={activeCardId}
        justCreatedId={justCreatedId}
        currentYearMonth={currentYearMonth}
        transformRef={transformRef}
        onActivate={handleActivate}
        onMove={handleMove}
        onNewCardLanded={handleNewCardLanded}
        onRequestCreate={handleRequestCreate}
        onMonthChange={handleMonthChange}
        onDelete={handleDelete}
        onContentChange={handleContentChange}
      />

      <TemporalNavigator
        months={availableMonths}
        currentYearMonth={currentYearMonth}
        onNavigate={setCurrentYearMonth}
      />

      <motion.button
        className="add-btn"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
        onClick={e => { e.stopPropagation(); handleAddClick(); }}
      >
        +
      </motion.button>

      <AnimatePresence>
        {showModal && (
          <CreateModal
            key="create-modal"
            onSave={handleSave}
            onClose={() => setShowModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
