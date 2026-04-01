import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Scissors } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';

interface StampGridProps {
  currentStamps: number;
  totalStamps: number;
  size?: 'small' | 'large';
}

export const StampGrid: React.FC<StampGridProps> = ({
  currentStamps,
  totalStamps,
  size = 'small',
}) => {
  const iconSize = size === 'small' ? 16 : 24;
  const circleSize = size === 'small' ? 32 : 44;
  const stamps = Array.from({ length: totalStamps }, (_, i) => i < currentStamps);

  return (
    <View style={styles.container}>
      {stamps.map((filled, index) => (
        <View
          key={index}
          style={[
            styles.circle,
            {
              width: circleSize,
              height: circleSize,
              borderRadius: circleSize / 2,
            },
            filled ? styles.circleFilled : styles.circleEmpty,
          ]}
        >
          {filled ? (
            <Scissors size={iconSize} color={Colors.background} strokeWidth={2.5} />
          ) : (
            <View
              style={[
                styles.innerDot,
                {
                  width: iconSize / 2,
                  height: iconSize / 2,
                  borderRadius: iconSize / 4,
                },
              ]}
            />
          )}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleFilled: {
    backgroundColor: Colors.gold,
  },
  circleEmpty: {
    borderWidth: 2,
    borderColor: Colors.textMuted,
    backgroundColor: Colors.transparent,
  },
  innerDot: {
    backgroundColor: Colors.textMuted,
    opacity: 0.3,
  },
});
