import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  Alert,
  ScrollView,
} from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing } from '../../constants/spacing';
import { InputField } from '../../components/ui/InputField';
import { GoldButton } from '../../components/ui/GoldButton';
import { loginUser } from '../../services/auth.service';
import { useAuthStore } from '../../store/useAuthStore';
import type { AuthScreenProps } from '../../types/navigation.types';

export const SignInScreen: React.FC<AuthScreenProps<'SignIn'>> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuthStore();

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Preenche todos os campos');
      return;
    }
    setLoading(true);
    try {
      const user = await loginUser(email, password);
      setUser(user);
    } catch (error: any) {
      Alert.alert('Erro', 'Email ou palavra-passe incorretos. Tenta novamente.');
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

        <Text style={styles.title}>Entrar</Text>
        <Text style={styles.subtitle}>Bem-vindo de volta!</Text>

        <View style={styles.form}>
          <InputField
            label="Email"
            placeholder="o.teu@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <InputField
            label="Palavra-passe"
            placeholder="A tua palavra-passe"
            value={password}
            onChangeText={setPassword}
            isPassword
          />

          <TouchableOpacity style={styles.forgotButton}>
            <Text style={styles.forgotText}>Esqueceste a palavra-passe?</Text>
          </TouchableOpacity>
        </View>

        <GoldButton
          title="Entrar"
          onPress={handleSignIn}
          loading={loading}
          style={styles.signInButton}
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
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: Spacing.xs,
  },
  forgotText: {
    color: Colors.gold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  signInButton: {
    marginTop: Spacing.xxl,
    width: '100%',
  },
});
