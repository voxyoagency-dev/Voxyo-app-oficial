import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Share } from 'react-native';
import { ChevronLeft, Download, Share2 } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { QRCodeDisplay } from '../../components/qr/QRCodeDisplay';
import { useAuthStore } from '../../store/useAuthStore';
import { generateBarbershopQRData } from '../../utils/qrHelpers';
import type { AdminScreenProps } from '../../types/navigation.types';

export const AdminQRCodeScreen: React.FC<AdminScreenProps<'AdminQRCode'>> = ({ navigation }) => {
  const { user } = useAuthStore();
  const qrData = generateBarbershopQRData(user?.barbershopId || '');

  const handleShare = async () => {
    try {
      await Share.share({
        message: 'Junta-te ao nosso programa de fidelizacao! Faz scan com a app Voxyo Agency.',
      });
    } catch {}
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <ChevronLeft size={28} color={Colors.white} />
      </TouchableOpacity>

      <Text style={styles.title}>QR Code da Barbearia</Text>
      <Text style={styles.subtitle}>
        Imprime ou partilha este codigo para os clientes adicionarem o teu cartao de fidelizacao.
      </Text>

      <View style={styles.qrContainer}>
        <QRCodeDisplay
          data={qrData}
          size={220}
          label="Faz scan com a app Voxyo Agency"
        />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          Afixa este QR Code na tua barbearia para que os clientes possam adicionar o cartao de fidelizacao a sua carteira digital.
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
          <Share2 size={20} color={Colors.gold} />
          <Text style={styles.actionText}>Partilhar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => Alert.alert('Download', 'Funcionalidade de download sera implementada com Expo Media Library.')}
          style={styles.actionButton}
        >
          <Download size={20} color={Colors.gold} />
          <Text style={styles.actionText}>Descarregar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.xl, paddingTop: 60 },
  backButton: { width: 44, height: 44, justifyContent: 'center', marginBottom: Spacing.lg },
  title: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.bold, marginBottom: Spacing.sm },
  subtitle: { color: Colors.textSecondary, fontSize: FontSize.md, lineHeight: 22, marginBottom: Spacing.xxl },
  qrContainer: { alignItems: 'center', marginBottom: Spacing.xxl },
  infoBox: {
    backgroundColor: Colors.backgroundLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.divider,
    marginBottom: Spacing.xxl,
  },
  infoText: { color: Colors.textSecondary, fontSize: FontSize.md, lineHeight: 22, textAlign: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.xxl },
  actionButton: { alignItems: 'center', gap: Spacing.xs },
  actionText: { color: Colors.gold, fontSize: FontSize.md, fontWeight: FontWeight.medium },
});
