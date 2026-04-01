import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { ChevronLeft, User, Stamp } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { useAuthStore } from '../../store/useAuthStore';
import { getBarbershopClients } from '../../services/firestore.service';
import { getUserProfile } from '../../services/auth.service';
import type { LoyaltyCard } from '../../types/card.types';
import type { AdminScreenProps } from '../../types/navigation.types';

interface ClientInfo {
  card: LoyaltyCard;
  name: string;
}

export const AdminClientsScreen: React.FC<AdminScreenProps<'AdminClients'>> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [clients, setClients] = useState<ClientInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    if (!user?.barbershopId) return;
    try {
      const cards = await getBarbershopClients(user.barbershopId);
      const clientInfos = await Promise.all(
        cards.map(async (card) => {
          const profile = await getUserProfile(card.userId).catch(() => null);
          return {
            card,
            name: profile ? `${profile.nome} ${profile.apelido}` : 'Cliente',
          };
        })
      );
      setClients(clientInfos);
    } catch {}
    setLoading(false);
  };

  const renderClient = ({ item }: { item: ClientInfo }) => (
    <View style={styles.clientCard}>
      <View style={styles.avatar}>
        <User size={20} color={Colors.gold} />
      </View>
      <View style={styles.clientInfo}>
        <Text style={styles.clientName}>{item.name}</Text>
        <View style={styles.stampRow}>
          <Stamp size={14} color={Colors.textMuted} />
          <Text style={styles.stampText}>
            {item.card.currentStamps}/{item.card.totalStamps} carimbos
          </Text>
        </View>
      </View>
      {item.card.isComplete && (
        <View style={styles.prizeBadge}>
          <Text style={styles.prizeBadgeText}>PREMIO</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <ChevronLeft size={28} color={Colors.white} />
      </TouchableOpacity>
      <Text style={styles.title}>Clientes</Text>
      <Text style={styles.subtitle}>{clients.length} clientes conectados</Text>

      <FlatList
        data={clients}
        renderItem={renderClient}
        keyExtractor={(item) => item.card.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {loading ? 'A carregar...' : 'Nenhum cliente encontrado'}
          </Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.xl, paddingTop: 60 },
  backButton: { width: 44, height: 44, justifyContent: 'center', marginBottom: Spacing.lg },
  title: { color: Colors.textPrimary, fontSize: FontSize.xxxl, fontWeight: FontWeight.bold },
  subtitle: { color: Colors.textSecondary, fontSize: FontSize.md, marginBottom: Spacing.xl },
  listContent: { paddingBottom: Spacing.huge },
  clientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.backgroundLighter,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  clientInfo: { flex: 1, gap: 2 },
  clientName: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.medium },
  stampRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  stampText: { color: Colors.textMuted, fontSize: FontSize.sm },
  prizeBadge: {
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  prizeBadgeText: { color: Colors.background, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.base, textAlign: 'center', marginTop: Spacing.xxl },
});
