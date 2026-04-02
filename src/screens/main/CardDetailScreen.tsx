import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Brightness from 'expo-brightness';
import {
  ChevronLeft,
  MapPin,
  Clock,
  Phone,
  Star,
  Gift,
  Trash2,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { StampGrid } from '../../components/cards/StampGrid';
import { QRCodeDisplay } from '../../components/qr/QRCodeDisplay';
import { GlassCard } from '../../components/ui/GlassCard';
import { useCardsStore } from '../../store/useCardsStore';
import { useAuthStore } from '../../store/useAuthStore';
import { getCardStamps, getBarbershop, getCard, deleteCard } from '../../services/firestore.service';
import { generateUserQRData } from '../../utils/qrHelpers';
import { formatDateTimePT } from '../../utils/formatDate';
import type { Stamp } from '../../types/card.types';
import type { Barbershop } from '../../types/barbershop.types';
import type { HomeScreenProps } from '../../types/navigation.types';

export const CardDetailScreen: React.FC<HomeScreenProps<'CardDetail'>> = ({ navigation, route }) => {
  const { cardId } = route.params;
  const { user } = useAuthStore();
  const { cards, removeCard, updateCard: updateCardStore, stamps, setStamps } = useCardsStore();
  const card = cards.find((c) => c.id === cardId);
  const [barbershop, setBarbershop] = useState<Barbershop | null>(null);
  const [originalBrightness, setOriginalBrightness] = useState<number | null>(null);
  const cardStamps = stamps[cardId] || [];

  // Re-fetch card data and stamps from Firebase on every focus
  useFocusEffect(
    useCallback(() => {
      if (!card) return;

      const refreshData = async () => {
        try {
          // Re-fetch card from Firebase to get updated stamps count
          const freshCard = await getCard(cardId);
          if (freshCard) {
            updateCardStore(cardId, {
              currentStamps: freshCard.currentStamps,
              isComplete: freshCard.isComplete,
            });
          }
          // Re-fetch stamps history
          const freshStamps = await getCardStamps(cardId);
          setStamps(cardId, freshStamps);
        } catch {}
      };

      refreshData();
      getBarbershop(card.barbershopId).then(setBarbershop).catch(() => {});
    }, [cardId])
  );

  useEffect(() => {
    const increaseBrightness = async () => {
      try {
        const current = await Brightness.getBrightnessAsync();
        setOriginalBrightness(current);
        await Brightness.setBrightnessAsync(1);
      } catch {}
    };
    increaseBrightness();

    return () => {
      if (originalBrightness !== null) {
        Brightness.setBrightnessAsync(originalBrightness).catch(() => {});
      }
    };
  }, [cardId]);

  const handleRemoveCard = () => {
    Alert.alert(
      'Remover Cartao',
      'Tens a certeza que queres remover este cartao? Esta acao e irreversivel.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCard(cardId);
              removeCard(cardId);
              navigation.goBack();
            } catch {
              Alert.alert('Erro', 'Nao foi possivel remover o cartao.');
            }
          },
        },
      ]
    );
  };

  if (!card) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Cartao nao encontrado</Text>
      </View>
    );
  }

  const qrData = generateUserQRData(user?.id || '', card.barbershopId, Date.now().toString());

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ChevronLeft size={28} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{card.barbershopNome}</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* QR Code */}
        <View style={styles.qrSection}>
          <QRCodeDisplay
            data={qrData}
            size={180}
            label="Mostra este codigo ao teu barbeiro para receber o carimbo"
          />
        </View>

        {/* Stamps */}
        <GlassCard style={styles.stampCard}>
          <Text style={styles.sectionTitle}>Os teus carimbos</Text>
          <StampGrid currentStamps={card.currentStamps} totalStamps={card.totalStamps} size="large" />
          <Text style={styles.stampStatus}>
            {card.isComplete
              ? 'Cartao completo! Resgata o teu premio!'
              : `Faltam ${card.totalStamps - card.currentStamps} carimbos para o teu premio!`}
          </Text>
        </GlassCard>

        {/* Prize */}
        <GlassCard style={styles.prizeCard}>
          <View style={styles.prizeRow}>
            <Gift size={24} color={Colors.gold} />
            <View style={styles.prizeInfo}>
              <Text style={styles.prizeLabel}>Premio</Text>
              <Text style={styles.prizeText}>{card.premio}</Text>
            </View>
          </View>
        </GlassCard>

        {/* Barbershop Info */}
        {barbershop && (
          <GlassCard style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Informacoes</Text>

            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => {
                const url = `https://maps.google.com/?q=${barbershop.latitude},${barbershop.longitude}`;
                Linking.openURL(url);
              }}
            >
              <MapPin size={18} color={Colors.gold} />
              <Text style={styles.infoText}>{barbershop.morada}</Text>
            </TouchableOpacity>

            <View style={styles.infoRow}>
              <Clock size={18} color={Colors.gold} />
              <Text style={styles.infoText}>
                {barbershop.horario?.segunda?.aberto
                  ? `${barbershop.horario.segunda.abertura} - ${barbershop.horario.segunda.fecho}`
                  : 'Horario indisponivel'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => Linking.openURL(`tel:${barbershop.telefone}`)}
            >
              <Phone size={18} color={Colors.gold} />
              <Text style={styles.infoText}>{barbershop.telefone}</Text>
            </TouchableOpacity>

            <View style={styles.infoRow}>
              <Star size={18} color={Colors.gold} fill={Colors.gold} />
              <Text style={styles.infoText}>
                {(barbershop.avaliacao || 0).toFixed(1)} ({barbershop.totalAvaliacoes || 0} avaliacoes)
              </Text>
            </View>
          </GlassCard>
        )}

        {/* Stamp History */}
        {cardStamps.length > 0 && (
          <GlassCard style={styles.historyCard}>
            <Text style={styles.sectionTitle}>Historico de carimbos</Text>
            {cardStamps.map((stamp) => (
              <View key={stamp.id} style={styles.historyItem}>
                <View style={styles.historyDot} />
                <View style={styles.historyInfo}>
                  <Text style={styles.historyDate}>{formatDateTimePT(stamp.timestamp)}</Text>
                  <Text style={styles.historyAdmin}>por {stamp.adminNome}</Text>
                </View>
              </View>
            ))}
          </GlassCard>
        )}

        {/* Remove Card */}
        <TouchableOpacity onPress={handleRemoveCard} style={styles.removeButton}>
          <Trash2 size={18} color={Colors.error} />
          <Text style={styles.removeText}>Remover Cartao</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: Spacing.huge,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: 60,
    paddingBottom: Spacing.base,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  qrSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  stampCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.base,
  },
  stampStatus: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textAlign: 'center',
    marginTop: Spacing.base,
  },
  prizeCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  prizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  prizeInfo: {
    flex: 1,
  },
  prizeLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  prizeText: {
    color: Colors.gold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  infoCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  infoText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    flex: 1,
  },
  historyCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.gold,
  },
  historyInfo: {
    flex: 1,
  },
  historyDate: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  historyAdmin: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
    padding: Spacing.base,
  },
  removeText: {
    color: Colors.error,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  errorText: {
    color: Colors.textSecondary,
    fontSize: FontSize.lg,
    textAlign: 'center',
    marginTop: 100,
  },
});
