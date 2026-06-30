import Dexie, { type Table } from 'dexie';
import type { MemoryCard } from './types';

class EchoesDB extends Dexie {
  cards!: Table<MemoryCard>;
  constructor() {
    super('myechoes');
    this.version(1).stores({ cards: 'id, createdAt' });
    this.version(2).stores({ cards: 'id, yearMonth, createdAt' }).upgrade(tx =>
      tx.table('cards').toCollection().modify((card: MemoryCard) => {
        card.yearMonth = new Date(card.createdAt).toISOString().slice(0, 7);
      })
    );
  }
}

export const db = new EchoesDB();
