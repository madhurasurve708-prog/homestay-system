import { useMemo } from 'react';
import { useHms } from '../context/HmsContext';

export function usePublicBootstrap() {
  const { state } = useHms();

  const occupiedSlots = useMemo(
    () =>
      state.bookings
        .filter((b) => b.status !== 'Cancelled' && b.status !== 'Checked-out')
        .map((b) => ({
          roomNumber: b.roomNumber,
          checkInDate: b.checkInDate,
          checkOutDate: b.checkOutDate,
        })),
    [state.bookings]
  );

  return {
    settings: state.settings,
    rooms: state.rooms,
    menuItems: state.foodMenu,
    customPhotoOverrides: state.customPhotoOverrides,
    occupiedSlots,
    loading: false,
    connected: true,
    refresh: async () => {},
  };
}
