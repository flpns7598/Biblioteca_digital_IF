import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Reservation } from '@/data/mockData';

interface LibraryContextType {
  favorites: string[];
  reservations: Reservation[];
  addFavorite: (bookId: string) => Promise<void>;
  removeFavorite: (bookId: string) => Promise<void>;
  isFavorite: (bookId: string) => boolean;
  addReservation: (reservation: Reservation) => Promise<void>;
  cancelReservation: (reservationId: string) => Promise<void>;
  updateReservation: (reservation: Reservation) => Promise<void>;
  isBookAvailable: (bookId: string) => boolean;
  refreshReservations: () => Promise<void>;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const favs = await AsyncStorage.getItem('favorites');
      if (favs) setFavorites(JSON.parse(favs));
      const res = await AsyncStorage.getItem('reservations');
      if (res) setReservations(JSON.parse(res));
    } catch (e) {
      // ignore
    }
  };

  const refreshReservations = async () => {
    const res = await AsyncStorage.getItem('reservations');
    if (res) setReservations(JSON.parse(res));
  };

  const addFavorite = async (bookId: string) => {
    const updated = [...favorites, bookId];
    setFavorites(updated);
    await AsyncStorage.setItem('favorites', JSON.stringify(updated));
  };

  const removeFavorite = async (bookId: string) => {
    const updated = favorites.filter(id => id !== bookId);
    setFavorites(updated);
    await AsyncStorage.setItem('favorites', JSON.stringify(updated));
  };

  const isFavorite = (bookId: string) => favorites.includes(bookId);

  const addReservation = async (reservation: Reservation) => {
    const updated = [...reservations, reservation];
    setReservations(updated);
    await AsyncStorage.setItem('reservations', JSON.stringify(updated));
  };

  const cancelReservation = async (reservationId: string) => {
    const updated = reservations.filter(r => r.id !== reservationId);
    setReservations(updated);
    await AsyncStorage.setItem('reservations', JSON.stringify(updated));
  };

  const updateReservation = async (reservation: Reservation) => {
    const updated = reservations.map(r => r.id === reservation.id ? reservation : r);
    setReservations(updated);
    await AsyncStorage.setItem('reservations', JSON.stringify(updated));
  };

  const isBookAvailable = (bookId: string) => {
    return !reservations.some(r => r.bookId === bookId && r.status === 'aprovado');
  };

  return (
    <LibraryContext.Provider value={{
      favorites,
      reservations,
      addFavorite,
      removeFavorite,
      isFavorite,
      addReservation,
      cancelReservation,
      updateReservation,
      isBookAvailable,
      refreshReservations,
    }}>
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
