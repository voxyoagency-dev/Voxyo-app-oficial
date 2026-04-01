import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import type { AuthScreenProps } from '../../types/navigation.types';

const CODE_LENGTH = 6;

export const OTPVerificationScreen: React.FC<AuthScreenProps<'OTPVerification'>> = ({
  navigation,
  route,
}) => {
  const { telemovel, indicativo } = route.params;
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(60);
  const [verified, setVerified] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleCodeChange = (text: string, index: number) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    if (text && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newCode.every((c) => c.length === 1)) {
      handleVerify(newCode.join(''));
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (fullCode: string) => {
    // TODO: Integrate with Firebase phone auth verification
    // For now, accept any 6-digit code
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setVerified(true);
    setTimeout(() => {
      // Navigate to main app — the AppNavigator will handle this based on auth state
    }, 2000);
  };

  const handleResend = () => {
    if (countdown > 0) return;
    setCountdown(60);
    // TODO: Resend OTP via Firebase
    Alert.alert('Codigo reenviado', `Um novo codigo foi enviado para ${indicativo} ${telemovel}`);
  };

  if (verified) {
    return (
      <View style={styles.container}>
        <View style={styles.successContainer}>
          <Text style={styles.successEmoji}>🎉</Text>
          <Text style={styles.successTitle}>Conta verificada!</Text>
          <Text style={styles.successSubtitle}>Bem-vindo ao Voxyo Agency</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <ChevronLeft size={28} color={Colors.white} />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>Verificacao</Text>
        <Text style={styles.subtitle}>
          Introduz o codigo de 6 digitos enviado para{'\n'}
          <Text style={styles.phoneText}>{indicativo} {telemovel}</Text>
        </Text>

        <View style={styles.codeContainer}>
          {code.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => { inputRefs.current[index] = ref; }}
              style={[styles.codeInput, digit ? styles.codeInputFilled : null]}
              value={digit}
              onChangeText={(text) => handleCodeChange(text.replace(/[^0-9]/g, ''), index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        <TouchableOpacity onPress={handleResend} disabled={countdown > 0} style={styles.resendButton}>
          <Text style={[styles.resendText, countdown > 0 && styles.resendTextDisabled]}>
            {countdown > 0 ? `Reenviar codigo (${countdown}s)` : 'Reenviar codigo'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.xl,
    paddingTop: 60,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  content: {
    flex: 1,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.base,
    lineHeight: 22,
    marginBottom: Spacing.xxxl,
  },
  phoneText: {
    color: Colors.gold,
    fontWeight: FontWeight.semibold,
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xxl,
  },
  codeInput: {
    width: 48,
    height: 56,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundLighter,
    color: Colors.textPrimary,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
  },
  codeInputFilled: {
    borderColor: Colors.gold,
  },
  resendButton: {
    alignItems: 'center',
  },
  resendText: {
    color: Colors.gold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  resendTextDisabled: {
    color: Colors.textMuted,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successEmoji: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  successTitle: {
    color: Colors.gold,
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
  },
  successSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.lg,
  },
});
