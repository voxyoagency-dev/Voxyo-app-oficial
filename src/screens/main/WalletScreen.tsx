import React, { useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { CreditCard } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing } from '../../constants/spacing';
import { CardStack } from '../../components/cards/CardStack';
import { EmptyState } from '../../components/common/EmptyState';
import { NotificationBadge } from '../../components/common/NotificationBadge';
import { useAuthStore } from '../../store/useAuthStore';
import { useCardsStore } from '../../store/useCardsStore';
import { useNotificationsStore } from '../../store/useNotificationsStore';
import { getUserCards } from '../../services/firestore.service';
import { getCurrentDatePT } from '../../utils/formatDate';
import type { HomeScreenProps } from '../../types/navigation.types';

export const WalletScreen: React.FC<HomeScreenProps<'Wallet'>> = ({ navigation }) => {
  const { user } = useAuthStore();
  const { cards, setCards, setLoading, isLoading, loadPersistedCards } = useCardsStore();
  const { unreadCount } = useNotificationsStore();

  // Re-fetch cards from Firebase every time the screen gains focus
  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      let cancelled = false;

      const fetchCards = async () => {
        setLoading(true);
        try {
          const userCards = await getUserCards(user.id);
          if (!cancelled) setCards(userCards);
        } catch (error) {
          // If Firebase fails, try loading cached cards
          if (!cancelled) await loadPersistedCards();
        } finally {
          if (!cancelled) setLoading(false);
        }
      };

      fetchCards();
      return () => { cancelled = true; };
    }, [user])
  );

  const handleCardPress = (cardId: string) => {
    navigation.navigate('CardDetail', { cardId });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Ola, {user?.nome || 'Utilizador'}!</Text>
          <Text style={styles.date}>{getCurrentDatePT()}</Text>
        </View>
        <NotificationBadge count={unreadCount} onPress={() => {}} />
      </View>

      {/* Cards */}
      {cards.length === 0 ? (
        <EmptyState
          icon={<CreditCard size={64} color={Colors.gold} />}
          title="Ainda nao tens cartoes"
          subtitle="Faz scan do QR Code de uma barbearia para comecar!"
          actionLabel="Adicionar Barbearia"
          onAction={() => (navigation as any).navigate('Scanner')}
        />
      ) : (
        <CardStack cards={cards} onCardPress={handleCardPress} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: 60,
    paddingBottom: Spacing.base,
  },
  greeting: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
  },
  date: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    marginTop: Spacing.xs,
    textTransform: 'capitalize',
  },
});
