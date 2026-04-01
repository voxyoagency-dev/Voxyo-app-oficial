import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ChevronLeft, Calendar } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { InputField } from '../../components/ui/InputField';
import { GoldButton } from '../../components/ui/GoldButton';
import { validateName } from '../../utils/validators';
import { formatDateShort } from '../../utils/formatDate';
import type { AuthScreenProps } from '../../types/navigation.types';

export const SignUpStep1Screen: React.FC<AuthScreenProps<'SignUpStep1'>> = ({ navigation }) => {
  const [nome, setNome] = useState('');
  const [apelido, setApelido] = useState('');
  const [dataNascimento, setDataNascimento] = useState<Date | null>(null);
  const [telemovel, setTelemovel] = useState('');
  const [indicativo, setIndicativo] = useState('+351');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!validateName(nome)) newErrors.nome = 'Nome e obrigatorio (minimo 2 caracteres)';
    if (!validateName(apelido)) newErrors.apelido = 'Apelido e obrigatorio (minimo 2 caracteres)';
    if (!dataNascimento) newErrors.dataNascimento = 'Data de nascimento e obrigatoria';
    if (!telemovel || telemovel.length < 9) newErrors.telemovel = 'Numero de telemovel invalido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validate()) return;
    navigation.navigate('SignUpStep2', {
      nome: nome.trim(),
      apelido: apelido.trim(),
      dataNascimento: dataNascimento!.toISOString(),
      telemovel,
      indicativo,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={Colors.white} />
        </TouchableOpacity>

        <Text style={styles.title}>Criar Conta</Text>
        <Text style={styles.subtitle}>Passo 1 de 2 — Informacoes Pessoais</Text>

        <View style={styles.form}>
          <InputField
            label="Nome"
            placeholder="O teu primeiro nome"
            value={nome}
            onChangeText={setNome}
            error={errors.nome}
            autoCapitalize="words"
          />

          <InputField
            label="Apelido"
            placeholder="O teu ultimo nome"
            value={apelido}
            onChangeText={setApelido}
            error={errors.apelido}
            autoCapitalize="words"
          />

          <View style={styles.dateField}>
            <Text style={styles.label}>Data de Nascimento</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={[styles.dateButton, errors.dataNascimento ? styles.dateButtonError : null]}
            >
              <Text style={[styles.dateText, !dataNascimento && styles.datePlaceholder]}>
                {dataNascimento ? formatDateShort(dataNascimento) : 'DD/MM/AAAA'}
              </Text>
              <Calendar size={20} color={Colors.textMuted} />
            </TouchableOpacity>
            {errors.dataNascimento && <Text style={styles.errorText}>{errors.dataNascimento}</Text>}
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={dataNascimento || new Date(2000, 0, 1)}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              maximumDate={new Date()}
              onChange={(_, date) => {
                setShowDatePicker(Platform.OS !== 'ios');
                if (date) setDataNascimento(date);
              }}
              themeVariant="dark"
            />
          )}

          <View style={styles.phoneRow}>
            <TouchableOpacity style={styles.indicativoButton}>
              <Text style={styles.indicativoText}>{indicativo}</Text>
            </TouchableOpacity>
            <View style={styles.phoneInput}>
              <InputField
                placeholder="912 345 678"
                value={telemovel}
                onChangeText={(text) => setTelemovel(text.replace(/[^0-9]/g, ''))}
                error={errors.telemovel}
                keyboardType="phone-pad"
                maxLength={15}
              />
            </View>
          </View>
        </View>

        <GoldButton title="Continuar" onPress={handleContinue} style={styles.continueButton} />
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
  label: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.sm,
  },
  dateField: {
    marginBottom: Spacing.base,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.backgroundLighter,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md + 2,
  },
  dateButtonError: {
    borderColor: Colors.error,
  },
  dateText: {
    color: Colors.textPrimary,
    fontSize: FontSize.base,
  },
  datePlaceholder: {
    color: Colors.textMuted,
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  indicativoButton: {
    backgroundColor: Colors.backgroundLighter,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md + 2,
    marginTop: 28,
  },
  indicativoText: {
    color: Colors.textPrimary,
    fontSize: FontSize.base,
  },
  phoneInput: {
    flex: 1,
  },
  continueButton: {
    marginTop: Spacing.xl,
    width: '100%',
  },
});
