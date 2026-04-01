import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
} from 'react-native';
import {
  Edit3,
  Lock,
  Bell,
  History,
  Star,
  HelpCircle,
  FileText,
  Shield,
  LogOut,
  Trash2,
  ChevronRight,
  Camera,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { GlassCard } from '../../components/ui/GlassCard';
import { useAuthStore } from '../../store/useAuthStore';
import { useCardsStore } from '../../store/useCardsStore';
import { logoutUser, deleteAccount } from '../../services/auth.service';

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, logout: storeLogout } = useAuthStore();
  const { cards, getTotalStamps, getTotalPrizes } = useCardsStore();

  const handleLogout = () => {
    Alert.alert('Terminar Sessao', 'Tens a certeza que queres sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          try {
            await logoutUser();
          } catch {}
          storeLogout();
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Eliminar Conta',
      'Esta acao e irreversivel. Todos os teus dados serao eliminados permanentemente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Confirmacao Final', 'Tens mesmo a certeza?', [
              { text: 'Nao', style: 'cancel' },
              {
                text: 'Sim, eliminar',
                style: 'destructive',
                onPress: async () => {
                  if (user) {
                    try {
                      await deleteAccount(user.id);
                    } catch {}
                  }
                  storeLogout();
                },
              },
            ]);
          },
        },
      ]
    );
  };

  const menuItems = [
    { icon: Edit3, label: 'Editar Perfil', onPress: () => navigation.navigate('EditProfile') },
    { icon: Lock, label: 'Alterar Palavra-passe', onPress: () => navigation.navigate('ChangePassword') },
    { icon: Bell, label: 'Notificacoes', onPress: () => navigation.navigate('NotificationSettings') },
    { icon: History, label: 'Historico Geral', onPress: () => navigation.navigate('History') },
    { icon: Star, label: 'Avaliar a App', onPress: () => {} },
    { icon: HelpCircle, label: 'Ajuda & Suporte', onPress: () => {} },
    { icon: FileText, label: 'Termos de Servico', onPress: () => {} },
    { icon: Shield, label: 'Politica de Privacidade', onPress: () => {} },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {user?.fotoPerfil ? (
            <Image source={{ uri: user.fotoPerfil }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {user?.nome?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>
          )}
          <TouchableOpacity style={styles.cameraButton}>
            <Camera size={16} color={Colors.background} />
          </TouchableOpacity>
        </View>
        <Text style={styles.name}>
          {user?.nome || ''} {user?.apelido || ''}
        </Text>
        <Text style={styles.phone}>
          {user?.indicativo || '+351'} {user?.telemovel || ''}
        </Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <GlassCard style={styles.statCard}>
          <Text style={styles.statNumber}>{getTotalStamps()}</Text>
          <Text style={styles.statLabel}>Carimbos</Text>
        </GlassCard>
        <GlassCard style={styles.statCard}>
          <Text style={styles.statNumber}>{getTotalPrizes()}</Text>
          <Text style={styles.statLabel}>Premios</Text>
        </GlassCard>
        <GlassCard style={styles.statCard}>
          <Text style={styles.statNumber}>{cards.length}</Text>
          <Text style={styles.statLabel}>Barbearias</Text>
        </GlassCard>
      </View>

      {/* Menu */}
      <View style={styles.menu}>
        {menuItems.map((item, index) => (
          <TouchableOpacity key={index} onPress={item.onPress} style={styles.menuItem}>
            <View style={styles.menuLeft}>
              <item.icon size={20} color={Colors.gold} />
              <Text style={styles.menuLabel}>{item.label}</Text>
            </View>
            <ChevronRight size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout */}
      <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
        <LogOut size={20} color={Colors.error} />
        <Text style={styles.logoutText}>Terminar Sessao</Text>
      </TouchableOpacity>

      {/* Delete */}
      <TouchableOpacity onPress={handleDeleteAccount} style={styles.deleteButton}>
        <Trash2 size={18} color={Colors.error} />
        <Text style={styles.deleteText}>Eliminar Conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: Spacing.huge,
  },
  header: {
    alignItems: 'center',
    paddingTop: 70,
    paddingBottom: Spacing.xl,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: Colors.gold,
  },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.backgroundLighter,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.gold,
  },
  avatarText: {
    color: Colors.gold,
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  phone: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    marginTop: Spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    color: Colors.gold,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  menu: {
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.backgroundLight,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.divider,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  menuLabel: {
    color: Colors.textPrimary,
    fontSize: FontSize.base,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xxl,
    padding: Spacing.base,
  },
  logoutText: {
    color: Colors.error,
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    opacity: 0.6,
  },
  deleteText: {
    color: Colors.error,
    fontSize: FontSize.md,
  },
});
