import { useState, useEffect, useCallback } from 'react';

interface GeolocationState {
  loading: boolean;
  latitude: number | null;
  longitude: number | null;
  error: string | null;
}

export function useGeolocation(options?: PositionOptions) {
  const [state, setState] = useState<GeolocationState>({
    loading: false,
    latitude: null,
    longitude: null,
    error: null,
  });

  const getPosition = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocation is not supported by your browser',
        loading: false,
      }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          loading: false,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          error: null,
        });
      },
      (error) => {
        setState({
          loading: false,
          latitude: null,
          longitude: null,
          error: error.message,
        });
      },
      options,
    );
  }, [options]);

  return { ...state, getPosition };
}
