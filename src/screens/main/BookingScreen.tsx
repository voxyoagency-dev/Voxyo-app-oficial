import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { CalendarDays } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';

export const BookingScreen: React.FC = () => {
  const handleNotify = () => {
    Alert.alert('Notificacao registada', 'Seras notificado quando os agendamentos estiverem disponiveis!');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <CalendarDays size={80} color={Colors.disabledGold} strokeWidth={1.2} />
        </View>

        <Text style={styles.title}>Agendamentos</Text>
        <Text style={styles.subtitle}>Em Breve</Text>

        <Text style={styles.description}>
          Estamos a preparar algo especial. Em breve poderas agendar os teus cortes diretamente pela app.
        </Text>

        <TouchableOpacity onPress={handleNotify} style={styles.notifyButton} activeOpacity={0.7}>
          <Text style={styles.notifyText}>Notificar-me quando estiver disponivel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(30, 30, 30, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xxl,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  title: {
    color: Colors.disabledGold,
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    color: Colors.disabledGold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.xl,
    opacity: 0.7,
  },
  description: {
    color: Colors.disabled,
    fontSize: FontSize.base,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing.xxl,
  },
  notifyButton: {
    borderWidth: 1,
    borderColor: Colors.disabledGold,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    opacity: 0.6,
  },
  notifyText: {
    color: Colors.disabledGold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
});
