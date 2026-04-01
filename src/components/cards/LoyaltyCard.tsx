import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gift } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { StampGrid } from './StampGrid';
import type { LoyaltyCard as LoyaltyCardType } from '../../types/card.types';

interface LoyaltyCardProps {
  card: LoyaltyCardType;
  onPress: (cardId: string) => void;
  isStacked?: boolean;
  stackIndex?: number;
}

export const LoyaltyCard: React.FC<LoyaltyCardProps> = ({
  card,
  onPress,
  isStacked = false,
  stackIndex = 0,
}) => {
  const remaining = card.totalStamps - card.currentStamps;
  const progress = card.currentStamps / card.totalStamps;

  return (
    <TouchableOpacity
      onPress={() => onPress(card.id)}
      activeOpacity={0.9}
      style={[
        styles.container,
        isStacked && {
          marginTop: stackIndex === 0 ? 0 : -80,
          zIndex: 100 - stackIndex,
        },
      ]}
    >
      <LinearGradient
        colors={['#1E1E1E', '#0E0E0E']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            {card.barbershopLogo ? (
              <Image source={{ uri: card.barbershopLogo }} style={styles.logo} />
            ) : (
              <View style={styles.logoPlaceholder}>
                <Text style={styles.logoText}>
                  {card.barbershopNome.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.barbershopName} numberOfLines={1}>
            {card.barbershopNome}
          </Text>
        </View>

        {/* Stamps */}
        <View style={styles.stampSection}>
          <StampGrid
            currentStamps={card.currentStamps}
            totalStamps={card.totalStamps}
            size="small"
          />
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {card.currentStamps}/{card.totalStamps}
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.remainingText}>
            {card.isComplete
              ? 'Premio disponivel!'
              : `Faltam ${remaining} carimbos para o teu premio!`}
          </Text>
          <View style={styles.prizeRow}>
            <Gift size={14} color={Colors.gold} />
            <Text style={styles.prizeText}>Premio: {card.premio}</Text>
          </View>
        </View>

        {/* Complete Badge */}
        {card.isComplete && (
          <View style={styles.completeBadge}>
            <Text style={styles.completeBadgeText}>PREMIO</Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Spacing.base,
    marginVertical: Spacing.sm,
    borderRadius: BorderRadius.xl,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.divider,
    minHeight: 200,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  logoContainer: {
    marginRight: Spacing.md,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  logoPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: Colors.background,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  barbershopName: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  stampSection: {
    marginBottom: Spacing.base,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.backgroundLighter,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.gold,
    borderRadius: 2,
  },
  progressText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  footer: {
    gap: Spacing.xs,
  },
  remainingText: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  prizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  prizeText: {
    color: Colors.gold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  completeBadge: {
    position: 'absolute',
    top: Spacing.base,
    right: Spacing.base,
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  completeBadgeText: {
    color: Colors.background,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 1,
  },
});
