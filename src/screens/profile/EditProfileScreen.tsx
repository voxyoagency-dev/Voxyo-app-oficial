import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ChevronLeft, Camera } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing } from '../../constants/spacing';
import { InputField } from '../../components/ui/InputField';
import { GoldButton } from '../../components/ui/GoldButton';
import { useAuthStore } from '../../store/useAuthStore';
import { updateUserProfile } from '../../services/auth.service';
import { uploadProfileImage } from '../../services/storage.service';
import type { ProfileScreenProps } from '../../types/navigation.types';

export const EditProfileScreen: React.FC<ProfileScreenProps<'EditProfile'>> = ({ navigation }) => {
  const { user, updateUser } = useAuthStore();
  const [nome, setNome] = useState(user?.nome || '');
  const [apelido, setApelido] = useState(user?.apelido || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0] && user) {
      try {
        const url = await uploadProfileImage(user.id, result.assets[0].uri);
        await updateUserProfile(user.id, { fotoPerfil: url });
        updateUser({ fotoPerfil: url });
      } catch {
        Alert.alert('Erro', 'Nao foi possivel alterar a foto de perfil.');
      }
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = { nome: nome.trim(), apelido: apelido.trim(), email: email.trim() };
      await updateUserProfile(user.id, data);
      updateUser(data);
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
      navigation.goBack();
    } catch {
      Alert.alert('Erro', 'Nao foi possivel atualizar o perfil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={Colors.white} />
        </TouchableOpacity>

        <Text style={styles.title}>Editar Perfil</Text>

        {/* Avatar */}
        <TouchableOpacity onPress={handlePickImage} style={styles.avatarSection}>
          {user?.fotoPerfil ? (
            <Image source={{ uri: user.fotoPerfil }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{nome.charAt(0)?.toUpperCase() || 'U'}</Text>
            </View>
          )}
          <View style={styles.cameraIcon}>
            <Camera size={16} color={Colors.background} />
          </View>
        </TouchableOpacity>

        <View style={styles.form}>
          <InputField label="Nome" value={nome} onChangeText={setNome} autoCapitalize="words" />
          <InputField label="Apelido" value={apelido} onChangeText={setApelido} autoCapitalize="words" />
          <InputField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        </View>

        <GoldButton title="Guardar Alteracoes" onPress={handleSave} loading={loading} style={styles.saveButton} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.xl, paddingTop: 60 },
  backButton: { width: 44, height: 44, justifyContent: 'center', marginBottom: Spacing.lg },
  title: { color: Colors.textPrimary, fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, marginBottom: Spacing.xl },
  avatarSection: { alignSelf: 'center', marginBottom: Spacing.xxl, position: 'relative' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: Colors.gold },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.backgroundLighter, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: Colors.gold },
  avatarText: { color: Colors.gold, fontSize: FontSize.title, fontWeight: FontWeight.bold },
  cameraIcon: { position: 'absolute', bottom: 0, right: 0, width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.gold, justifyContent: 'center', alignItems: 'center' },
  form: { gap: Spacing.xs },
  saveButton: { marginTop: Spacing.xl, width: '100%' },
});
