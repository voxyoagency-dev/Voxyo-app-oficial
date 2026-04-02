import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { ChevronLeft, Plus, Gift, Search } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { useAuthStore } from '../../store/useAuthStore';
import { getBarbershopClients, updateCard, addStamp, getBarbershop, getAllBarbershops, getUserProfile } from '../../services/firestore.service';
import { sendStampNotification, sendPrizeNotification } from '../../services/notifications.service';
import type { AdminScreenProps } from '../../types/navigation.types';

const getBrandName = (name: string) => {
  if (!name) return '';
  const match = name.match(/^(.*?)\s*\(.*?\)$/);
  return match ? match[1].trim() : name.trim();
};

export const AdminClientsScreen: React.FC<AdminScreenProps<'AdminClients'>> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [clients, setClients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchClients = async () => {
    if (!user?.barbershopId) return;
    setLoading(true);
    try {
      const adminShop = await getBarbershop(user.barbershopId).catch(() => null);
      const brandName = adminShop ? getBrandName(adminShop.nome) : '';

      let allClients: any[] = [];

      if (brandName) {
        const allShops = await getAllBarbershops().catch(() => []);
        const siblingShops = allShops.filter((b: any) => b.nome && getBrandName(b.nome) === brandName);

        const clientPromises = siblingShops.map((shop: any) => getBarbershopClients(shop.id).catch(() => []));
        const clientsArrays = await Promise.all(clientPromises);

        const merged = clientsArrays.flat();
        const uniqueClientsMap = new Map();
        merged.forEach(c => uniqueClientsMap.set(c.userId, c));
        allClients = Array.from(uniqueClientsMap.values());
      } else {
        allClients = await getBarbershopClients(user.barbershopId).catch(() => []);
      }

      // Fetch real user names from profiles
      const userIds = [...new Set(allClients.map((c: any) => c.userId))] as string[];
      const profiles = await Promise.all(
        userIds.map((id) => getUserProfile(id).catch(() => null))
      );
      const profileMap = new Map<string, string>();
      profiles.forEach((p, i) => {
        if (p) profileMap.set(userIds[i], `${p.nome || ''} ${p.apelido || ''}`.trim());
      });

      const enrichedClients = allClients.map((card: any) => ({
        ...card,
        userName: profileMap.get(card.userId) || card.userName || undefined,
      }));

      setClients(enrichedClients);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar a lista de clientes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [user]);

  const handleAddStamp = (clientCard: any) => {
    if (clientCard.isComplete) {
      Alert.alert('Aviso', 'Este cartão já está completo. O cliente deve resgatar o prémio primeiro.');
      return;
    }

    Alert.alert(
      'Dar Carimbo Manual',
      'Tens a certeza que pretendes dar 1 carimbo a este cliente?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              const newStamps = (clientCard.currentStamps || 0) + 1;
              const isComplete = newStamps >= clientCard.totalStamps;

              await addStamp({
                cardId: clientCard.id,
                userId: clientCard.userId,
                barbershopId: user?.barbershopId || '',
                adminId: user?.id || '',
                adminNome: `${user?.nome || ''} ${user?.apelido || ''}`,
                timestamp: new Date().toISOString(),
              });

              await updateCard(clientCard.id, {
                currentStamps: newStamps,
                isComplete,
              });

              const shopName = clientCard.barbershopNome || 'a tua barbearia';
              if (isComplete) {
                await sendPrizeNotification(clientCard.userId, shopName, clientCard.premio);
              } else {
                await sendStampNotification(clientCard.userId, shopName, clientCard.totalStamps - newStamps);
              }

              Alert.alert('Sucesso', 'Carimbo adicionado com sucesso!');
              fetchClients();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível adicionar o carimbo.');
            }
          }
        }
      ]
    );
  };

  const handleRedeemPrize = (clientCard: any) => {
    Alert.alert(
      'Resgatar Prémio',
      `Confirmas que o cliente usufruiu do prémio: ${clientCard.premio}? O cartão será reiniciado.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              await updateCard(clientCard.id, {
                currentStamps: 0,
                isComplete: false,
              });
              Alert.alert('Sucesso', 'Prémio resgatado! O cartão do cliente voltou a zero.');
              fetchClients();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível resgatar o prémio.');
            }
          }
        }
      ]
    );
  };

  const filteredClients = clients.filter((c) => {
    const name = (c.nome || c.userName || c.userId || '').toLowerCase();
    return name.includes(searchQuery.toLowerCase());
  });

  const renderClient = ({ item }: { item: any }) => {
    const clientName = item.userName || `Cliente`;

    return (
      <View style={styles.clientCard}>
        <View style={styles.clientInfo}>
          <Text style={styles.clientName} numberOfLines={1}>{clientName}</Text>
          <Text style={styles.stampText}>
            Carimbos: <Text style={{ color: Colors.gold }}>{item.currentStamps || 0}</Text> / {item.totalStamps}
          </Text>
          {item.isComplete && (
            <Text style={styles.prizeText}>Prémio: {item.premio}</Text>
          )}
        </View>

        <View style={styles.actionButtons}>
          {!item.isComplete ? (
            <TouchableOpacity style={styles.stampButton} onPress={() => handleAddStamp(item)}>
              <Plus size={18} color={Colors.white} />
              <Text style={styles.buttonText}>Carimbo</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.redeemButton} onPress={() => handleRedeemPrize(item)}>
              <Gift size={18} color={Colors.white} />
              <Text style={styles.buttonText}>Resgatar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>Gerir Clientes</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={20} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Procurar cliente..."
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Client List */}
      {loading ? (
        <ActivityIndicator size="large" color={Colors.gold} style={styles.loader} />
      ) : (
        <FlatList
          data={filteredClients}
          keyExtractor={(item) => item.id || item.userId}
          renderItem={renderClient}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {searchQuery ? 'Nenhum cliente encontrado na pesquisa.' : 'Ainda não tens clientes fidelizados.'}
            </Text>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: 60, paddingBottom: Spacing.base },
  backButton: { width: 44, height: 44, justifyContent: 'center', marginRight: Spacing.xs },
  title: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.backgroundLight, marginHorizontal: Spacing.xl, marginBottom: Spacing.lg, paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.divider },
  searchInput: { flex: 1, marginLeft: Spacing.sm, color: Colors.textPrimary, fontSize: FontSize.base },
  loader: { marginTop: 100 },
  listContent: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.huge },
  clientCard: { backgroundColor: Colors.backgroundLight, borderRadius: BorderRadius.lg, padding: Spacing.base, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.divider, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clientInfo: { flex: 1, marginRight: Spacing.sm },
  clientName: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, marginBottom: 4 },
  stampText: { color: Colors.textSecondary, fontSize: FontSize.base },
  prizeText: { color: Colors.success, fontSize: FontSize.sm, fontWeight: FontWeight.bold, marginTop: Spacing.xs },
  actionButtons: { flexDirection: 'row', alignItems: 'center' },
  stampButton: { backgroundColor: Colors.gold, flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, gap: Spacing.xs },
  redeemButton: { backgroundColor: Colors.success, flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, gap: Spacing.xs },
  buttonText: { color: Colors.white, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.base, textAlign: 'center', marginTop: Spacing.xxl },
});