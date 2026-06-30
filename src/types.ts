export interface MemoryCard {
  id: string;
  imageData: string;
  content: string;
  createdAt: number;
  yearMonth: string;
  position: { x: number; y: number };
  rotation: number;
  emotionColor?: string;
}
