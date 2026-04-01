import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { LoyaltyCard } from './LoyaltyCard';
import type { LoyaltyCard as LoyaltyCardType } from '../../types/card.types';
import { Spacing } from '../../constants/spacing';

interface CardStackProps {
  cards: LoyaltyCardType[];
  onCardPress: (cardId: string) => void;
}

export const CardStack: React.FC<CardStackProps> = ({ cards, onCardPress }) => {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {cards.map((card, index) => (
        <LoyaltyCard
          key={card.id}
          card={card}
          onPress={onCardPress}
          isStacked={false}
          stackIndex={index}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingVertical: Spacing.base,
  },
});
