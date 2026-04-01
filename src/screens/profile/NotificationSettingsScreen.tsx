import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { useAuthStore } from '../../store/useAuthStore';
import { updateUserProfile } from '../../services/auth.service';
import type { ProfileScreenProps } from '../../types/navigation.types';

export const NotificationSettingsScreen: React.FC<ProfileScreenProps<'NotificationSettings'>> = ({ navigation }) => {
  const { user, updateUser } = useAuthStore();
  const [notifs, setNotifs] = useState(user?.notificacoes || {
    novosCarimbos: true,
    premiosProntos: true,
    promocoes: true,
    lembreteAniversario: true,
  });

  const handleToggle = async (key: keyof typeof notifs) => {
    const updated = { ...notifs, [key]: !notifs[key] };
    setNotifs(updated);
    if (user) {
      try {
        await updateUserProfile(user.id, { notificacoes: updated });
        updateUser({ notificacoes: updated });
      } catch {}
    }
  };

  const settings = [
    { key: 'novosCarimbos' as const, label: 'Novos carimbos recebidos', description: 'Recebe uma notificacao quando recebes um carimbo' },
    { key: 'premiosProntos' as const, label: 'Premios prontos a resgatar', description: 'Sabe quando completaste um cartao' },
    { key: 'promocoes' as const, label: 'Promocoes e novidades', description: 'Ofertas especiais das barbearias' },
    { key: 'lembreteAniversario' as const, label: 'Lembrete de aniversario', description: 'Surpresas no teu dia especial' },
  ];

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <ChevronLeft size={28} color={Colors.white} />
      </TouchableOpacity>
      <Text style={styles.title}>Notificacoes</Text>

      <View style={styles.list}>
        {settings.map((item) => (
          <View key={item.key} style={styles.item}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemLabel}>{item.label}</Text>
              <Text style={styles.itemDescription}>{item.description}</Text>
            </View>
            <Switch
              value={notifs[item.key]}
              onValueChange={() => handleToggle(item.key)}
              trackColor={{ false: Colors.backgroundLighter, true: Colors.goldDark }}
              thumbColor={notifs[item.key] ? Colors.gold : Colors.textMuted}
            />
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.xl, paddingTop: 60 },
  backButton: { width: 44, height: 44, justifyContent: 'center', marginBottom: Spacing.lg },
  title: { color: Colors.textPrimary, fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, marginBottom: Spacing.xxl },
  list: { backgroundColor: Colors.backgroundLight, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.divider, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  itemInfo: { flex: 1, marginRight: Spacing.base },
  itemLabel: { color: Colors.textPrimary, fontSize: FontSize.base, fontWeight: FontWeight.medium },
  itemDescription: { color: Colors.textMuted, fontSize: FontSize.sm, marginTop: 2 },
});
