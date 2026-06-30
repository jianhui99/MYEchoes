import { createContext, useContext, useState } from 'react';

interface PeriodContextValue {
  currentYearMonth: string;
  setCurrentYearMonth: (ym: string) => void;
}

const PeriodContext = createContext<PeriodContextValue | null>(null);

function todayYearMonth() {
  return new Date().toISOString().slice(0, 7);
}

export function PeriodProvider({ children }: { children: React.ReactNode }) {
  const [currentYearMonth, setCurrentYearMonth] = useState(todayYearMonth);
  return (
    <PeriodContext.Provider value={{ currentYearMonth, setCurrentYearMonth }}>
      {children}
    </PeriodContext.Provider>
  );
}

export function usePeriod() {
  const ctx = useContext(PeriodContext);
  if (!ctx) throw new Error('usePeriod must be used within PeriodProvider');
  return ctx;
}
