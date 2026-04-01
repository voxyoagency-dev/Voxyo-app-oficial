import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { ChevronLeft, Check, Square } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { InputField } from '../../components/ui/InputField';
import { GoldButton } from '../../components/ui/GoldButton';
import { validateEmail, validatePassword, passwordsMatch } from '../../utils/validators';
import { registerUser } from '../../services/auth.service';
import { useAuthStore } from '../../store/useAuthStore';
import type { AuthScreenProps } from '../../types/navigation.types';

export const SignUpStep2Screen: React.FC<AuthScreenProps<'SignUpStep2'>> = ({ navigation, route }) => {
  const { nome, apelido, dataNascimento, telemovel, indicativo } = route.params;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [receberComunicacoes, setReceberComunicacoes] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { setUser } = useAuthStore();

  const passwordValidation = validatePassword(password);

  const getStrengthColor = () => {
    switch (passwordValidation.strength) {
      case 'forte': return Colors.success;
      case 'media': return Colors.warning;
      default: return Colors.error;
    }
  };

  const getStrengthWidth = () => {
    if (password.length === 0) return '0%';
    switch (passwordValidation.strength) {
      case 'forte': return '100%';
      case 'media': return '66%';
      default: return '33%';
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!validateEmail(email)) newErrors.email = 'Email invalido';
    if (!passwordValidation.isValid) newErrors.password = passwordValidation.errors.join(', ');
    if (!passwordsMatch(password, confirmPassword)) newErrors.confirmPassword = 'As palavras-passe nao coincidem';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateAccount = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await registerUser(email, password, {
        nome,
        apelido,
        email,
        telemovel,
        indicativo,
        dataNascimento,
        fotoPerfil: null,
        receberComunicacoes,
      });
      setUser(user);
      navigation.navigate('OTPVerification', { telemovel, indicativo, isNewUser: true });
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Nao foi possivel criar a conta. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={Colors.white} />
        </TouchableOpacity>

        <Text style={styles.title}>Criar Conta</Text>
        <Text style={styles.subtitle}>Passo 2 de 2 — Credenciais</Text>

        <View style={styles.form}>
          <InputField
            label="Email"
            placeholder="o.teu@email.com"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <InputField
            label="Palavra-passe"
            placeholder="Minimo 8 caracteres"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            isPassword
          />

          {password.length > 0 && (
            <View style={styles.strengthContainer}>
              <View style={styles.strengthBar}>
                <View
                  style={[
                    styles.strengthFill,
                    { width: getStrengthWidth() as any, backgroundColor: getStrengthColor() },
                  ]}
                />
              </View>
              <Text style={[styles.strengthText, { color: getStrengthColor() }]}>
                {password.length > 0
                  ? passwordValidation.strength === 'forte'
                    ? 'Forte'
                    : passwordValidation.strength === 'media'
                    ? 'Media'
                    : 'Fraca'
                  : ''}
              </Text>
            </View>
          )}

          <InputField
            label="Confirmar Palavra-passe"
            placeholder="Repete a palavra-passe"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            error={errors.confirmPassword}
            isPassword
          />

          <TouchableOpacity
            onPress={() => setReceberComunicacoes(!receberComunicacoes)}
            style={styles.checkboxRow}
          >
            {receberComunicacoes ? (
              <View style={styles.checkboxChecked}>
                <Check size={14} color={Colors.background} strokeWidth={3} />
              </View>
            ) : (
              <View style={styles.checkboxUnchecked} />
            )}
            <Text style={styles.checkboxLabel}>Aceito receber comunicacoes e promocoes</Text>
          </TouchableOpacity>
        </View>

        <GoldButton
          title="Criar Conta"
          onPress={handleCreateAccount}
          loading={loading}
          style={styles.createButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.xl,
    paddingTop: 60,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.base,
    marginBottom: Spacing.xxl,
  },
  form: {
    gap: Spacing.xs,
  },
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.sm,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.backgroundLighter,
    borderRadius: 2,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: 2,
  },
  strengthText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  checkboxUnchecked: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundLighter,
  },
  checkboxChecked: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: Colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    flex: 1,
  },
  createButton: {
    marginTop: Spacing.xl,
    width: '100%',
  },
});
