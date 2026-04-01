import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import {
  Stamp,
  Gift,
  Users,
  ScanLine,
  QrCode,
  Settings,
  CreditCard,
  ArrowLeft,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { GlassCard } from '../../components/ui/GlassCard';
import { GoldButton } from '../../components/ui/GoldButton';
import { useAuthStore } from '../../store/useAuthStore';
import { getBarbershopStampsToday, getBarbershopClients } from '../../services/firestore.service';
import type { AdminScreenProps } from '../../types/navigation.types';

export const AdminDashboardScreen: React.FC<AdminScreenProps<'AdminDashboard'>> = ({ navigation }) => {
  const { user, toggleProfessionalMode } = useAuthStore();
  const [stampsToday, setStampsToday] = useState(0);
  const [prizesToday, setPrizesToday] = useState(0);
  const [totalClients, setTotalClients] = useState(0);

  useEffect(() => {
    if (user?.barbershopId) {
      getBarbershopStampsToday(user.barbershopId)
        .then((s) => setStampsToday(s.length))
        .catch(() => {});
      getBarbershopClients(user.barbershopId)
        .then((c) => setTotalClients(c.length))
        .catch(() => {});
    }
  }, [user]);

  const stats = [
    { icon: Stamp, label: 'Carimbos hoje', value: stampsToday, color: Colors.gold },
    { icon: Gift, label: 'Premios resgatados', value: prizesToday, color: Colors.success },
    { icon: Users, label: 'Total clientes', value: totalClients, color: Colors.goldLight },
  ];

  const menuItems = [
    { icon: ScanLine, label: 'Dar Carimbo', screen: 'AdminScan', primary: true },
    { icon: CreditCard, label: 'Configurar Cartao', screen: 'AdminCardSetup', primary: false },
    { icon: Users, label: 'Gerir Clientes', screen: 'AdminClients', primary: false },
    { icon: QrCode, label: 'QR Code da Barbearia', screen: 'AdminQRCode', primary: false },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={toggleProfessionalMode} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Painel Profissional</Text>
          <Text style={styles.subtitle}>Resumo do dia</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {stats.map((stat, i) => (
          <GlassCard key={i} style={styles.statCard}>
            <stat.icon size={22} color={stat.color} />
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </GlassCard>
        ))}
      </View>

      {/* Scan Button */}
      <GoldButton
        title="Dar Carimbo"
        onPress={() => navigation.navigate('AdminScan')}
        style={styles.scanButton}
      />

      {/* Menu */}
      <View style={styles.menu}>
        {menuItems.filter(m => !m.primary).map((item, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => navigation.navigate(item.screen as any)}
            style={styles.menuItem}
          >
            <View style={styles.menuIcon}>
              <item.icon size={22} color={Colors.gold} />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingTop: 60, paddingBottom: Spacing.huge },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.xxl },
  backButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  title: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
  subtitle: { color: Colors.textSecondary, fontSize: FontSize.md },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl },
  statCard: { flex: 1, alignItems: 'center', gap: Spacing.xs },
  statValue: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
  statLabel: { color: Colors.textMuted, fontSize: FontSize.xs, textAlign: 'center' },
  scanButton: { marginBottom: Spacing.xl, width: '100%' },
  menu: { gap: Spacing.md },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.backgroundLighter,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuLabel: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.medium },
});
