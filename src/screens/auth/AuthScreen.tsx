import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing } from '../../constants/spacing';
import { GoldButton } from '../../components/ui/GoldButton';
import { GoldOutlineButton } from '../../components/ui/GoldOutlineButton';
import type { AuthScreenProps } from '../../types/navigation.types';

export const AuthScreen: React.FC<AuthScreenProps<'Auth'>> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>Voxyo</Text>
          <Text style={styles.logoSubText}>Agency</Text>
        </View>
      </View>

      <View style={styles.bottomSection}>
        <GoldButton
          title="Criar Conta"
          onPress={() => navigation.navigate('SignUpStep1')}
          style={styles.button}
        />
        <GoldOutlineButton
          title="Entrar"
          onPress={() => navigation.navigate('SignIn')}
          style={styles.button}
        />

        <Text style={styles.termsText}>
          Ao continuar, aceitas os nossos{' '}
          <Text style={styles.termsLink}>Termos de Servico</Text>
          {' '}e{' '}
          <Text style={styles.termsLink}>Politica de Privacidade</Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 52,
    fontWeight: FontWeight.extrabold,
    color: Colors.gold,
    letterSpacing: 3,
  },
  logoSubText: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 8,
    marginTop: -4,
  },
  bottomSection: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.huge,
    gap: Spacing.md,
  },
  button: {
    width: '100%',
  },
  termsText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.base,
    lineHeight: 18,
  },
  termsLink: {
    color: Colors.gold,
    textDecorationLine: 'underline',
  },
});
