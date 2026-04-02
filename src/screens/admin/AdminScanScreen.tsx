import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Check, Gift } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { QRScanner } from '../../components/qr/QRScanner';
import { GoldButton } from '../../components/ui/GoldButton';
import { GoldOutlineButton } from '../../components/ui/GoldOutlineButton';
import { useAuthStore } from '../../store/useAuthStore';
import { parseQRData, isValidUserQR } from '../../utils/qrHelpers';
import {
  getCardByUserAndBarbershop,
  updateCard,
  addStamp,
  getUserProfile,
  getBarbershop,
  getUserCards
} from '../../services/firestore.service';
import type { ParsedQRData } from '../../utils/qrHelpers';
import { sendStampNotification, sendPrizeNotification } from '../../services/notifications.service';
import type { AdminScreenProps } from '../../types/navigation.types';

const getBrandName = (name: string) => {
  if (!name) return '';
  const match = name.match(/^(.*?)\s*\(.*?\)$/);
  return match ? match[1].trim() : name.trim();
};

type ScanState = 'scanning' | 'confirm' | 'success' | 'prize';

export const AdminScanScreen: React.FC<AdminScreenProps<'AdminScan'>> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [state, setState] = useState<ScanState>('scanning');
  const [clientName, setClientName] = useState('');
  const [currentStamp, setCurrentStamp] = useState(0);
  const [totalStamps, setTotalStamps] = useState(0);
  const [cardId, setCardId] = useState('');
  const [clientId, setClientId] = useState('');
  const [premio, setPremio] = useState('');
  const [barbershopName, setBarbershopName] = useState('');

  const handleScan = async (data: string) => {
    const parsed = parseQRData(data);

    if (!isValidUserQR(parsed) || !parsed || !user?.barbershopId) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('QR Code invalido', 'Este QR Code nao e valido.', [
        { text: 'Tentar novamente', onPress: () => setState('scanning') },
      ]);
      return;
    }

    const userId = parsed.userId!;

    try {
      let card = await getCardByUserAndBarbershop(userId, user.barbershopId).catch(() => null);

      if (!card) {
        const adminShop = await getBarbershop(user.barbershopId).catch(() => null);
        if (adminShop) {
          const brandName = getBrandName(adminShop.nome);
          const userCards = await getUserCards(userId).catch(() => []);
          card = userCards.find((c: any) => c.barbershopNome === brandName || c.barbershopId === user.barbershopId) || null;
        }
      }

      if (!card) {
        Alert.alert('Erro', 'Este cliente nao tem cartao nesta barbearia.', [
          { text: 'OK', onPress: () => setState('scanning') },
        ]);
        return;
      }

      if (card.isComplete) {
        Alert.alert('Cartao completo', 'Este cliente ja completou o cartao. O premio esta disponivel.');
        setState('scanning');
        return;
      }

      const profile = await getUserProfile(userId);
      setClientName(profile ? `${profile.nome} ${profile.apelido}` : 'Cliente');
      setCurrentStamp(card.currentStamps + 1);
      setTotalStamps(card.totalStamps);
      setCardId(card.id);
      setClientId(userId);
      setPremio(card.premio);
      const adminShop = await getBarbershop(user.barbershopId).catch(() => null);
      setBarbershopName(adminShop ? getBrandName(adminShop.nome) : 'a tua barbearia');
      setState('confirm');
    } catch {
      Alert.alert('Erro', 'Ocorreu um erro. Tenta novamente.', [
        { text: 'OK', onPress: () => setState('scanning') },
      ]);
    }
  };

  const handleConfirm = async () => {
    try {
      await addStamp({
        cardId,
        userId: clientId,
        barbershopId: user?.barbershopId || '',
        adminId: user?.id || '',
        adminNome: `${user?.nome || ''} ${user?.apelido || ''}`,
        timestamp: new Date().toISOString(),
      });

      const isComplete = currentStamp >= totalStamps;
      await updateCard(cardId, {
        currentStamps: currentStamp,
        isComplete,
      });

      if (isComplete) {
        await sendPrizeNotification(clientId, barbershopName, premio);
        setState('prize');
      } else {
        await sendStampNotification(clientId, barbershopName, totalStamps - currentStamp);
        setState('success');
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert('Erro', 'Nao foi possivel dar o carimbo.');
    }
  };

  if (state === 'confirm') {
    return (
      <View style={styles.confirmContainer}>
        <View style={styles.confirmCard}>
          <Text style={styles.confirmTitle}>Confirmar Carimbo</Text>
          <Text style={styles.confirmClient}>{clientName}</Text>
          <View style={styles.stampInfo}>
            <Text style={styles.stampText}>
              Carimbo {currentStamp} de {totalStamps}
            </Text>
          </View>
          <View style={styles.confirmButtons}>
            <GoldButton title="Confirmar" onPress={handleConfirm} style={styles.confirmBtn} />
            <GoldOutlineButton title="Cancelar" onPress={() => setState('scanning')} style={styles.confirmBtn} />
          </View>
        </View>
      </View>
    );
  }

  if (state === 'success') {
    return (
      <View style={styles.resultContainer}>
        <View style={styles.successIcon}>
          <Check size={48} color={Colors.background} strokeWidth={3} />
        </View>
        <Text style={styles.resultTitle}>Carimbo dado!</Text>
        <Text style={styles.resultSubtitle}>
          {clientName} — {currentStamp}/{totalStamps}
        </Text>
        <View style={styles.resultButtons}>
          <GoldButton title="Novo Scan" onPress={() => setState('scanning')} size="medium" />
          <GoldOutlineButton title="Voltar" onPress={() => navigation.goBack()} size="medium" />
        </View>
      </View>
    );
  }

  if (state === 'prize') {
    return (
      <View style={styles.resultContainer}>
        <View style={styles.prizeIcon}>
          <Gift size={48} color={Colors.background} strokeWidth={2} />
        </View>
        <Text style={styles.prizeTitle}>Cartao completo!</Text>
        <Text style={styles.resultSubtitle}>
          {clientName} completou o cartao!
        </Text>
        <Text style={styles.prizeText}>Premio: {premio}</Text>
        <View style={styles.resultButtons}>
          <GoldButton title="Novo Scan" onPress={() => setState('scanning')} size="medium" />
          <GoldOutlineButton title="Voltar" onPress={() => navigation.goBack()} size="medium" />
        </View>
      </View>
    );
  }

  return (
    <QRScanner
      onScan={handleScan}
      onClose={() => navigation.goBack()}
      title="Aponta para o QR Code do cliente"
      subtitle="Le o codigo pessoal do cliente para dar o carimbo"
    />
  );
};

const styles = StyleSheet.create({
  confirmContainer: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', padding: Spacing.xl },
  confirmCard: { backgroundColor: Colors.backgroundLight, borderRadius: BorderRadius.xl, padding: Spacing.xxl, alignItems: 'center', borderWidth: 1, borderColor: Colors.divider },
  confirmTitle: { color: Colors.textSecondary, fontSize: FontSize.base, marginBottom: Spacing.sm },
  confirmClient: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.bold, marginBottom: Spacing.lg },
  stampInfo: { backgroundColor: Colors.backgroundLighter, borderRadius: BorderRadius.md, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  stampText: { color: Colors.gold, fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  confirmButtons: { width: '100%', gap: Spacing.md },
  confirmBtn: { width: '100%' },
  resultContainer: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center', padding: Spacing.xxl },
  successIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.success, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.xl },
  prizeIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.gold, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.xl },
  resultTitle: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.bold, marginBottom: Spacing.sm },
  prizeTitle: { color: Colors.gold, fontSize: FontSize.xxl, fontWeight: FontWeight.bold, marginBottom: Spacing.sm },
  resultSubtitle: { color: Colors.textSecondary, fontSize: FontSize.base, marginBottom: Spacing.md },
  prizeText: { color: Colors.gold, fontSize: FontSize.lg, fontWeight: FontWeight.semibold, marginBottom: Spacing.xl },
  resultButtons: { gap: Spacing.md, marginTop: Spacing.lg },
});
