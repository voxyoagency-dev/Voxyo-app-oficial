import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';

interface QRCodeDisplayProps {
  data: string;
  size?: number;
  label?: string;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  data,
  size = 200,
  label,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.qrFrame}>
        <View style={styles.qrInner}>
          <QRCode
            value={data}
            size={size}
            backgroundColor={Colors.white}
            color={Colors.background}
          />
        </View>
      </View>
      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  qrFrame: {
    padding: 4,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.gold,
    backgroundColor: Colors.backgroundLighter,
  },
  qrInner: {
    padding: Spacing.base,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.white,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },
});
