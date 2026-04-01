import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Search, MapPin, Star, Clock } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/fonts';
import { Spacing, BorderRadius } from '../../constants/spacing';
import { useCardsStore } from '../../store/useCardsStore';
import { getAllBarbershops } from '../../services/firestore.service';
import type { Barbershop } from '../../types/barbershop.types';

const { height } = Dimensions.get('window');

export const ExploreScreen: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const { barbershops, setBarbershops } = useCardsStore();

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      }
    })();

    getAllBarbershops().then(setBarbershops).catch(() => {});
  }, []);

  const filteredBarbershops = barbershops.filter((b) =>
    b.nome.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isOpen = (barbershop: Barbershop): boolean => {
    const now = new Date();
    const days = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'] as const;
    const today = days[now.getDay()];
    const horario = barbershop.horario?.[today];
    if (!horario?.aberto) return false;
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    return currentTime >= horario.abertura && currentTime <= horario.fecho;
  };

  const renderBarbershop = ({ item }: { item: Barbershop }) => {
    const open = isOpen(item);
    return (
      <TouchableOpacity style={styles.barbershopCard} activeOpacity={0.8}>
        <View style={styles.cardImageContainer}>
          {item.fotoCapa ? (
            <Image source={{ uri: item.fotoCapa }} style={styles.cardImage} />
          ) : (
            <View style={styles.cardImagePlaceholder}>
              <Text style={styles.placeholderText}>{item.nome.charAt(0)}</Text>
            </View>
          )}
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName} numberOfLines={1}>{item.nome}</Text>
          <View style={styles.cardRow}>
            <Star size={14} color={Colors.gold} fill={Colors.gold} />
            <Text style={styles.cardRating}>{item.avaliacao.toFixed(1)}</Text>
            <MapPin size={14} color={Colors.textMuted} />
            <Text style={styles.cardDistance}>Perto de ti</Text>
          </View>
          <View style={styles.statusRow}>
            <Clock size={12} color={open ? Colors.success : Colors.error} />
            <Text style={[styles.statusText, { color: open ? Colors.success : Colors.error }]}>
              {open ? 'Aberta' : 'Fechada'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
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
          {filteredBarbershops.map((b) => (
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
          data={filteredBarbershops}
          renderItem={renderBarbershop}
          keyExtractor={(item) => item.id}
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
    flexDirection: 'row',
    backgroundColor: Colors.backgroundLight,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  cardImageContainer: {
    width: 90,
    height: 90,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.backgroundLighter,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: Colors.gold,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
  },
  cardInfo: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  cardName: {
    color: Colors.textPrimary,
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  cardRating: {
    color: Colors.gold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginRight: Spacing.sm,
  },
  cardDistance: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statusText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  emptyText: {
    color: Colors.textMuted,
    fontSize: FontSize.base,
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
});
