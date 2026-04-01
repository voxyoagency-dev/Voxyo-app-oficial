import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing } from '../../constants/spacing';
import { InputField } from '../../components/ui/InputField';
import { GoldButton } from '../../components/ui/GoldButton';
import { changePassword } from '../../services/auth.service';
import { validatePassword, passwordsMatch } from '../../utils/validators';
import type { ProfileScreenProps } from '../../types/navigation.types';

export const ChangePasswordScreen: React.FC<ProfileScreenProps<'ChangePassword'>> = ({ navigation }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = async () => {
    if (!currentPassword) {
      Alert.alert('Erro', 'Introduz a tua palavra-passe atual.');
      return;
    }
    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      Alert.alert('Erro', validation.errors.join('\n'));
      return;
    }
    if (!passwordsMatch(newPassword, confirmPassword)) {
      Alert.alert('Erro', 'As palavras-passe nao coincidem.');
      return;
    }
    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      Alert.alert('Sucesso', 'Palavra-passe alterada com sucesso!');
      navigation.goBack();
    } catch {
      Alert.alert('Erro', 'Palavra-passe atual incorreta.');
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
        <Text style={styles.title}>Alterar Palavra-passe</Text>
        <View style={styles.form}>
          <InputField label="Palavra-passe atual" value={currentPassword} onChangeText={setCurrentPassword} isPassword />
          <InputField label="Nova palavra-passe" placeholder="Minimo 8 caracteres" value={newPassword} onChangeText={setNewPassword} isPassword />
          <InputField label="Confirmar nova palavra-passe" value={confirmPassword} onChangeText={setConfirmPassword} isPassword />
        </View>
        <GoldButton title="Alterar Palavra-passe" onPress={handleChange} loading={loading} style={styles.button} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.xl, paddingTop: 60 },
  backButton: { width: 44, height: 44, justifyContent: 'center', marginBottom: Spacing.lg },
  title: { color: Colors.textPrimary, fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, marginBottom: Spacing.xxl },
  form: { gap: Spacing.xs },
  button: { marginTop: Spacing.xl, width: '100%' },
});
