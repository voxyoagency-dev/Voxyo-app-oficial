import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Search, MapPin, Star, Clock, Phone } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { useAuthStore } from '../../store/useAuthStore';
import { useCardsStore } from '../../store/useCardsStore';
import { getAllBarbershops, createCard, getUserCards } from '../../services/firestore.service';
import type { Barbershop } from '../../types/barbershop.types';
import { generateUserQRData } from '../../utils/qrHelpers';

const { height } = Dimensions.get('window');

export const ExploreScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const { user } = useAuthStore();
  const { barbershops, setBarbershops, cards, setCards, addCard } = useCardsStore();

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      }
    })();

    getAllBarbershops().then((fetched) => {
      setBarbershops(fetched);
    }).catch(() => {
      setBarbershops([]);
    });
  }, []);

  // Re-fetch user cards on focus so "Cartão na Carteira" is always up-to-date
  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getUserCards(user.id).then(setCards).catch(() => {});
    }, [user])
  );

  const validBarbershops = barbershops
    .filter(b => b !== null && b !== undefined)
    .map((b: any) => ({
      ...b,
      nome: b.nome || b.Nome || b.name || b.Name || '⚠️ Barbearia Sem Nome (Erro Firebase)',
      avaliacao: Number(b.avaliacao || b.Avaliacao || b.rating || b.Rating || 0),
      totalAvaliacoes: Number(b.totalAvaliacoes || b.TotalAvaliacoes || b.reviews || 0),
      latitude: Number(b.latitude || b.Latitude || b.lat || b.Lat || 0),
      longitude: Number(b.longitude || b.Longitude || b.lng || b.Lng || b.lon || 0),
      morada: b.morada || b.Morada || b.address || b.Address || '',
      telefone: b.telefone || b.Telefone || b.phone || b.Phone || '',
      fotoCapa: b.fotoCapa || b.FotoCapa || b.cover || b.image || null,
      logo: b.logo || b.Logo || null,
    }))
    .filter((b) =>
      (b.nome || '').toLowerCase().includes((searchQuery || '').toLowerCase())
    );

  const userLat = location?.coords.latitude;
  const userLon = location?.coords.longitude;

  const grouped = validBarbershops.reduce((acc, b) => {
    const brandName = getBrandName(b.nome);

    let distance = Infinity;
    if (userLat && userLon && b.latitude && b.longitude) {
      distance = getDistance(userLat, userLon, b.latitude, b.longitude);
    }

    if (!acc[brandName]) {
      acc[brandName] = {
        masterId: b.id,
        brandName,
        fotoCapa: b.fotoCapa,
        avaliacao: b.avaliacao || 0,
        totalAvaliacoes: b.totalAvaliacoes || 0,
        premio: b.premio || 'Prémio',
        totalCarimbos: b.totalCarimbos || 10,
        logo: b.logo || null,
        locations: [],
        minDistance: distance,
      };
    }

    acc[brandName].locations.push({ ...b, distance });
    if (distance < acc[brandName].minDistance) {
      acc[brandName].minDistance = distance;
      acc[brandName].masterId = b.id; // Usa sempre o ID real da localização mais próxima
    }

    return acc;
  }, {} as Record<string, any>);

  const groupedArray = Object.values(grouped).sort((a: any, b: any) => a.minDistance - b.minDistance);

  const handleGroupPress = async (group: any) => {
    if (!user) {
      Alert.alert('Acesso Restrito', 'Precisas de fazer login para adicionar um cartão.');
      return;
    }

    Alert.alert(
      'Adicionar Cartão',
      `Queres adicionar o cartão da ${group.brandName} à tua carteira?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Adicionar',
          onPress: async () => {
            try {
            const qrData = generateUserQRData(user.id, group.masterId, Date.now().toString());
              const newCard = await createCard({
                userId: user.id,
                userName: `${user.nome || ''} ${user.apelido || ''}`.trim() || 'Cliente',
              barbershopId: group.masterId,
                barbershopNome: group.brandName,
                barbershopLogo: group.logo,
                currentStamps: 0,
                totalStamps: group.totalCarimbos,
                premio: group.premio,
                isComplete: false,
                qrCodeData: qrData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
              addCard(newCard);
              Alert.alert('Sucesso!', 'O cartão foi adicionado à tua carteira.');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível adicionar o cartão. Tenta novamente.');
            }
          },
        },
      ]
    );
  };

  const renderGroup = ({ item }: { item: any }) => {
    const existingCard = cards.find((c) =>
      c.barbershopNome === item.brandName ||
      c.barbershopId === item.masterId ||
      item.locations.some((loc: any) => loc.id === c.barbershopId)
    );

    const handlePress = () => {
      if (existingCard) {
        Alert.alert('Cartão na Carteira', 'Já tens este cartão! Vai à aba Carteira para o poderes usar.');
      } else {
        handleGroupPress(item);
      }
    };

    const sortedLocations = [...item.locations].sort((a, b) => a.distance - b.distance);

    return (
      <View style={styles.barbershopCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardImageContainer}>
            {item.fotoCapa || item.locations[0]?.fotoCapa ? (
              <Image source={{ uri: item.fotoCapa || item.locations[0]?.fotoCapa }} style={styles.cardImage} />
            ) : (
              <View style={styles.cardImagePlaceholder}>
                <Text style={styles.placeholderText}>{(item.brandName || 'B').charAt(0)}</Text>
              </View>
            )}
          </View>
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardName} numberOfLines={1}>{item.brandName}</Text>
            <View style={styles.cardRow}>
              <Star size={14} color={Colors.gold} fill={Colors.gold} />
              <Text style={styles.cardRating}>
                {(item.avaliacao).toFixed(1)} ({item.totalAvaliacoes} avaliações)
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardDetails}>
          {sortedLocations.map((loc: any, index: number) => {
            const locNameMatch = loc.nome.match(/\((.*?)\)/);
            const locLabel = locNameMatch ? locNameMatch[1] : (item.locations.length > 1 ? `Local ${index + 1}` : null);
            const horarioText = getHorarioHojeText(loc.horario);

            return (
              <View key={loc.id} style={[styles.locationGroup, index > 0 && styles.locationDivider]}>
                {locLabel && <Text style={styles.locationLabel}>{locLabel}</Text>}
                <View style={styles.detailRow}>
                  <MapPin size={16} color={Colors.textMuted} />
                  <Text style={styles.detailText} numberOfLines={1}>
                    {loc.morada} {loc.distance !== Infinity && `• ${formatDistance(loc.distance)}`}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Phone size={16} color={Colors.textMuted} />
                  <Text style={styles.detailText}>{loc.telefone}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Clock size={16} color={Colors.textMuted} />
                  <Text style={styles.detailText}>Hoje: {horarioText}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <TouchableOpacity 
          style={[styles.actionButton, existingCard && styles.actionButtonDisabled]} 
          onPress={handlePress} 
          activeOpacity={0.7}
        >
          <Text style={[styles.actionButtonText, existingCard && styles.actionButtonTextDisabled]}>
            {existingCard ? 'Cartão na Carteira' : 'Adicionar Cartão'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Pesquisar barbearias..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location?.coords.latitude || 38.7223,
            longitude: location?.coords.longitude || -9.1393,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
          customMapStyle={mapDarkStyle}
        >
          {validBarbershops.map((b) => (
            <Marker
              key={b.id}
              coordinate={{ latitude: b.latitude, longitude: b.longitude }}
              title={b.nome}
              pinColor={Colors.gold}
            />
          ))}
        </MapView>
      </View>

      {/* List */}
      <View style={styles.listContainer}>
        <Text style={styles.listTitle}>Barbearias perto de ti</Text>
        <FlatList
          data={groupedArray}
          renderItem={renderGroup}
          keyExtractor={(item: any) => item.brandName}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Nenhuma barbearia encontrada</Text>
          }
        />
      </View>
    </View>
  );
};

// Helpers
const deg2rad = (deg: number) => deg * (Math.PI / 180);
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Earth radius in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const formatDistance = (dist: number) => {
  if (dist === Infinity) return '';
  if (dist < 1) return `${Math.round(dist * 1000)}m`;
  return `${dist.toFixed(1)}km`;
};

const getBrandName = (name: string) => {
  if (!name) return 'Barbearia';
  const match = name.match(/^(.*?)\s*\(.*?\)$/);
  return match ? match[1].trim() : name.trim();
};

const getHorarioHojeText = (horario: any) => {
  const now = new Date();
  const days = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'] as const;
  const today = days[now.getDay()];
  const horarioHoje = horario?.[today];
  return horarioHoje?.aberto ? `${horarioHoje.abertura} - ${horarioHoje.fecho}` : 'Fechado hoje';
};

const mapDarkStyle = [
  { elementType: 'geometry', stylers: [{ color: '#212121' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#212121' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2c2c2c' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#000000' }] },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchContainer: {
    paddingHorizontal: Spacing.base,
    paddingTop: 60,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.background,
    zIndex: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundLighter,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.base,
  },
  mapContainer: {
    height: height * 0.3,
  },
  map: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
  },
  listTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.md,
  },
  listContent: {
    paddingBottom: Spacing.huge,
  },
  barbershopCard: {
    backgroundColor: Colors.backgroundLight,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.divider,
    padding: Spacing.base,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.base,
  },
  cardImageContainer: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginRight: Spacing.base,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImagePlaceholder: {
    backgroundColor: Colors.backgroundLighter,
    justifyContent: 'center',
    alignItems: 'center',
    width: 60,
    height: 60,
  },
  placeholderText: {
    color: Colors.gold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  cardHeaderText: {
    flex: 1,
    justifyContent: 'center',
  },
  cardName: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.xs,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  cardRating: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  cardDetails: {
    marginBottom: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  locationGroup: {
    paddingTop: Spacing.base,
    gap: Spacing.sm,
  },
  locationDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    marginTop: Spacing.base,
  },
  locationLabel: {
    color: Colors.gold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    marginBottom: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  detailText: {
    color: Colors.textMuted,
    fontSize: FontSize.base,
  },
  actionButton: {
    backgroundColor: Colors.gold,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonDisabled: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  actionButtonText: {
    color: Colors.white,
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
  },
  actionButtonTextDisabled: {
    color: Colors.gold,
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: FontSize.base,
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
});
