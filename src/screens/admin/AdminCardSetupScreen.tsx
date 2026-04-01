import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { InputField } from '../../components/ui/InputField';
import { GoldButton } from '../../components/ui/GoldButton';
import { StampGrid } from '../../components/cards/StampGrid';
import { useAuthStore } from '../../store/useAuthStore';
import { updateBarbershop } from '../../services/firestore.service';
import type { AdminScreenProps } from '../../types/navigation.types';

export const AdminCardSetupScreen: React.FC<AdminScreenProps<'AdminCardSetup'>> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [totalStamps, setTotalStamps] = useState('7');
  const [premio, setPremio] = useState('Corte gratis');
  const [loading, setLoading] = useState(false);

  const stampCount = parseInt(totalStamps) || 7;

  const handleSave = async () => {
    if (!user?.barbershopId) return;
    if (stampCount < 3 || stampCount > 20) {
      Alert.alert('Erro', 'O numero de carimbos deve ser entre 3 e 20.');
      return;
    }
    if (!premio.trim()) {
      Alert.alert('Erro', 'Define um premio para o cartao.');
      return;
    }
    setLoading(true);
    try {
      await updateBarbershop(user.barbershopId, {
        totalCarimbos: stampCount,
        premio: premio.trim(),
      });
      Alert.alert('Sucesso', 'Cartao de fidelidade atualizado!');
      navigation.goBack();
    } catch {
      Alert.alert('Erro', 'Nao foi possivel guardar as alteracoes.');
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
        <Text style={styles.title}>Configurar Cartao</Text>

        <InputField
          label="Numero de carimbos"
          value={totalStamps}
          onChangeText={(t) => setTotalStamps(t.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
          maxLength={2}
        />

        <InputField
          label="Premio ao completar"
          placeholder="Ex: Corte gratis"
          value={premio}
          onChangeText={setPremio}
        />

        {/* Preview */}
        <Text style={styles.previewLabel}>Pre-visualizacao</Text>
        <View style={styles.previewCard}>
          <StampGrid currentStamps={Math.floor(stampCount / 2)} totalStamps={stampCount} size="large" />
          <Text style={styles.previewText}>Premio: {premio || '...'}</Text>
        </View>

        <GoldButton title="Guardar" onPress={handleSave} loading={loading} style={styles.saveButton} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.xl, paddingTop: 60 },
  backButton: { width: 44, height: 44, justifyContent: 'center', marginBottom: Spacing.lg },
  title: { color: Colors.textPrimary, fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, marginBottom: Spacing.xxl },
  previewLabel: { color: Colors.textSecondary, fontSize: FontSize.md, fontWeight: FontWeight.medium, marginBottom: Spacing.sm, marginTop: Spacing.lg },
  previewCard: {
    backgroundColor: Colors.backgroundLight,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  previewText: { color: Colors.gold, fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  saveButton: { marginTop: Spacing.xxl, width: '100%' },
});
