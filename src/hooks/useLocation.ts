import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

interface LocationState {
  latitude: number;
  longitude: number;
  loading: boolean;
  error: string | null;
}

export const useLocation = () => {
  const [state, setState] = useState<LocationState>({
    latitude: 38.7223,
    longitude: -9.1393,
    loading: true,
    error: null,
  });

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setState((s) => ({ ...s, loading: false, error: 'Permissao de localizacao negada' }));
        return;
      }
      try {
        const loc = await Location.getCurrentPositionAsync({});
        setState({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          loading: false,
          error: null,
        });
      } catch {
        setState((s) => ({ ...s, loading: false, error: 'Nao foi possivel obter a localizacao' }));
      }
    })();
  }, []);

  return state;
};
