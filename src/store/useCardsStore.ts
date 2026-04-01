import { create } from 'zustand';
import type { LoyaltyCard, Stamp, Prize } from '../types/card.types';
import type { Barbershop } from '../types/barbershop.types';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CardsStore {
  cards: LoyaltyCard[];
  barbershops: Barbershop[];
  stamps: Record<string, Stamp[]>;
  prizes: Prize[];
  isLoading: boolean;

  setCards: (cards: LoyaltyCard[]) => void;
  addCard: (card: LoyaltyCard) => void;
  updateCard: (cardId: string, data: Partial<LoyaltyCard>) => void;
  removeCard: (cardId: string) => void;
  setBarbershops: (barbershops: Barbershop[]) => void;
  setStamps: (cardId: string, stamps: Stamp[]) => void;
  addStamp: (cardId: string, stamp: Stamp) => void;
  setPrizes: (prizes: Prize[]) => void;
  addPrize: (prize: Prize) => void;
  setLoading: (loading: boolean) => void;
  getTotalStamps: () => number;
  getTotalPrizes: () => number;
  persistCards: () => Promise<void>;
  loadPersistedCards: () => Promise<void>;
}

export const useCardsStore = create<CardsStore>((set, get) => ({
  cards: [],
  barbershops: [],
  stamps: {},
  prizes: [],
  isLoading: false,

  setCards: (cards) => {
    set({ cards });
    get().persistCards();
  },

  addCard: (card) => {
    set((state) => ({ cards: [card, ...state.cards] }));
    get().persistCards();
  },

  updateCard: (cardId, data) => {
    set((state) => ({
      cards: state.cards.map((c) => (c.id === cardId ? { ...c, ...data } : c)),
    }));
    get().persistCards();
  },

  removeCard: (cardId) => {
    set((state) => ({ cards: state.cards.filter((c) => c.id !== cardId) }));
    get().persistCards();
  },

  setBarbershops: (barbershops) => set({ barbershops }),

  setStamps: (cardId, stamps) => {
    set((state) => ({
      stamps: { ...state.stamps, [cardId]: stamps },
    }));
  },

  addStamp: (cardId, stamp) => {
    set((state) => ({
      stamps: {
        ...state.stamps,
        [cardId]: [stamp, ...(state.stamps[cardId] || [])],
      },
    }));
  },

  setPrizes: (prizes) => set({ prizes }),

  addPrize: (prize) => {
    set((state) => ({ prizes: [prize, ...state.prizes] }));
  },

  setLoading: (isLoading) => set({ isLoading }),

  getTotalStamps: () => {
    return get().cards.reduce((sum, card) => sum + card.currentStamps, 0);
  },

  getTotalPrizes: () => get().prizes.length,

  persistCards: async () => {
    try {
      await AsyncStorage.setItem('cached_cards', JSON.stringify(get().cards));
    } catch {}
  },

  loadPersistedCards: async () => {
    try {
      const data = await AsyncStorage.getItem('cached_cards');
      if (data) set({ cards: JSON.parse(data) });
    } catch {}
  },
}));
