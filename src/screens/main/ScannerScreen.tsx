import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing } from '../../constants/spacing';
import { QRScanner } from '../../components/qr/QRScanner';
import { GoldButton } from '../../components/ui/GoldButton';
import { useAuthStore } from '../../store/useAuthStore';
import { useCardsStore } from '../../store/useCardsStore';
import { parseQRData, isValidBarbershopQR } from '../../utils/qrHelpers';
import { getBarbershop, getCardByUserAndBarbershop, createCard } from '../../services/firestore.service';
import { generateUserQRData } from '../../utils/qrHelpers';

type ScanState = 'scanning' | 'success' | 'error';

export const ScannerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [state, setState] = useState<ScanState>('scanning');
  const [addedName, setAddedName] = useState('');
  const { user } = useAuthStore();
  const { addCard } = useCardsStore();

  const handleScan = async (data: string) => {
    const parsed = parseQRData(data);

    if (!isValidBarbershopQR(parsed)) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('QR Code invalido', 'Este QR Code nao pertence a uma barbearia Voxyo.', [
        { text: 'Tentar novamente', onPress: () => setState('scanning') },
      ]);
      return;
    }

    if (!user || !parsed) return;
    const barbershopId = parsed.id!;

    try {
      const existing = await getCardByUserAndBarbershop(user.id, barbershopId);
      if (existing) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert('Cartao existente', 'Ja tens este cartao na tua carteira!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
        return;
      }

      const barbershop = await getBarbershop(barbershopId);
      if (!barbershop) {
        Alert.alert('Erro', 'Barbearia nao encontrada.', [
          { text: 'OK', onPress: () => setState('scanning') },
        ]);
        return;
      }

      const qrData = generateUserQRData(user.id, barbershop.id, Date.now().toString());
      const newCard = await createCard({
        userId: user.id,
        barbershopId: barbershop.id,
        barbershopNome: barbershop.nome,
        barbershopLogo: barbershop.logo,
        currentStamps: 0,
        totalStamps: barbershop.totalCarimbos,
        premio: barbershop.premio,
        isComplete: false,
        qrCodeData: qrData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      addCard(newCard);
      setAddedName(barbershop.nome);
      setState('success');
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Erro', 'Nao foi possivel adicionar o cartao. Tenta novamente.', [
        { text: 'OK', onPress: () => setState('scanning') },
      ]);
    }
  };

  if (state === 'success') {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Check size={48} color={Colors.background} strokeWidth={3} />
        </View>
        <Text style={styles.successTitle}>Barbearia adicionada!</Text>
        <Text style={styles.successSubtitle}>
          {addedName} foi adicionada a tua carteira
        </Text>
        <View style={styles.successButton}>
          <GoldButton
            title="Ver Carteira"
            onPress={() => navigation.goBack()}
            size="medium"
          />
        </View>
      </View>
    );
  }

  return (
    <QRScanner
      onScan={handleScan}
      onClose={() => navigation.goBack()}
    />
  );
};

const styles = StyleSheet.create({
  successContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xxl,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  successTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
  },
  successSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.base,
    textAlign: 'center',
  },
  successButton: {
    marginTop: Spacing.xxl,
  },
});
