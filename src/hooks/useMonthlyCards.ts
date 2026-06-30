import { useState, useEffect, useCallback } from 'react';
import { db } from '../db';
import type { MemoryCard } from '../types';

export function useMonthlyCards(currentYearMonth: string) {
  const [cards, setCards] = useState<MemoryCard[]>([]);

  useEffect(() => {
    db.cards.where('yearMonth').equals(currentYearMonth).toArray().then(setCards);
  }, [currentYearMonth]);

  return [cards, setCards] as const;
}

const todayYM = () => new Date().toISOString().slice(0, 7);

export function useAvailableMonths(currentYearMonth: string) {
  const [months, setMonths] = useState<string[]>([]);

  const refresh = useCallback(() => {
    db.cards.orderBy('yearMonth').uniqueKeys().then(keys => {
      // Always include today's month and the currently selected month
      const merged = new Set([...(keys as string[]), currentYearMonth, todayYM()]);
      setMonths([...merged].sort().reverse());
    });
  }, [currentYearMonth]);

  useEffect(() => { refresh(); }, [refresh]);

  return [months, refresh] as const;
}
