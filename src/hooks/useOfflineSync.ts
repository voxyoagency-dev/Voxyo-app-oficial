import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useCardsStore } from '../store/useCardsStore';
import { useAuthStore } from '../store/useAuthStore';
import { getUserCards } from '../services/firestore.service';

export const useOfflineSync = () => {
  const { user } = useAuthStore();
  const { setCards, loadPersistedCards } = useCardsStore();

  useEffect(() => {
    // Load cached cards on mount
    loadPersistedCards();

    // Sync when connectivity changes
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected && user) {
        getUserCards(user.id)
          .then(setCards)
          .catch(() => {});
      }
    });

    return () => unsubscribe();
  }, [user]);
};
