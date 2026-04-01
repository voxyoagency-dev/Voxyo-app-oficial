import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { ChevronLeft, Stamp, Gift, CreditCard } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { useAuthStore } from '../../store/useAuthStore';
import { formatDateTimePT } from '../../utils/formatDate';
import type { ProfileScreenProps } from '../../types/navigation.types';

interface HistoryItem {
  id: string;
  type: 'stamp' | 'prize' | 'card_added';
  title: string;
  subtitle: string;
  date: string;
}

export const HistoryScreen: React.FC<ProfileScreenProps<'History'>> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'stamps' | 'prizes'>('all');

  // TODO: Fetch real history from Firestore
  // For now, display empty state

  const filteredItems = items.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'stamps') return item.type === 'stamp';
    if (filter === 'prizes') return item.type === 'prize';
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'stamp': return <Stamp size={20} color={Colors.gold} />;
      case 'prize': return <Gift size={20} color={Colors.success} />;
      case 'card_added': return <CreditCard size={20} color={Colors.goldLight} />;
      default: return null;
    }
  };

  const renderItem = ({ item }: { item: HistoryItem }) => (
    <View style={styles.historyItem}>
      <View style={styles.iconCircle}>{getIcon(item.type)}</View>
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
      </View>
      <Text style={styles.itemDate}>{formatDateTimePT(item.date)}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <ChevronLeft size={28} color={Colors.white} />
      </TouchableOpacity>
      <Text style={styles.title}>Historico</Text>

      {/* Filters */}
      <View style={styles.filters}>
        {(['all', 'stamps', 'prizes'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterButton, filter === f && styles.filterActive]}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'Tudo' : f === 'stamps' ? 'Carimbos' : 'Premios'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Sem historico para mostrar</Text>
            <Text style={styles.emptySubtext}>As tuas atividades aparecerao aqui</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.xl, paddingTop: 60 },
  backButton: { width: 44, height: 44, justifyContent: 'center', marginBottom: Spacing.lg },
  title: { color: Colors.textPrimary, fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, marginBottom: Spacing.lg },
  filters: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  filterButton: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.base, borderRadius: BorderRadius.full, backgroundColor: Colors.backgroundLighter, borderWidth: 1, borderColor: Colors.border },
  filterActive: { backgroundColor: Colors.gold, borderColor: Colors.gold },
  filterText: { color: Colors.textSecondary, fontSize: FontSize.md, fontWeight: FontWeight.medium },
  filterTextActive: { color: Colors.background },
  listContent: { flexGrow: 1 },
  historyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.backgroundLighter, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  itemInfo: { flex: 1 },
  itemTitle: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.medium },
  itemSubtitle: { color: Colors.textMuted, fontSize: FontSize.sm },
  itemDate: { color: Colors.textMuted, fontSize: FontSize.xs },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: Spacing.massive },
  emptyText: { color: Colors.textSecondary, fontSize: FontSize.lg, fontWeight: FontWeight.medium },
  emptySubtext: { color: Colors.textMuted, fontSize: FontSize.md, marginTop: Spacing.xs },
});
