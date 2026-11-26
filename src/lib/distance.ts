export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // 1 decimal place
}

export interface DeliveryCalcParams {
  subtotal: number;
  deliveryCharge?: number;
  freeDeliveryMin?: number;
  deliveryPerKm?: number;
  storeLatitude?: number | null;
  storeLongitude?: number | null;
  customerLatitude?: number | null;
  customerLongitude?: number | null;
}

export function calculateDeliveryDetails(params: DeliveryCalcParams): {
  deliveryFee: number;
  distanceKm: number | null;
  isFreeDelivery: boolean;
} {
  const freeMin = params.freeDeliveryMin ?? 500;
  const baseCharge = params.deliveryCharge ?? 40;
  const perKm = params.deliveryPerKm ?? 10;

  let distanceKm: number | null = null;
  if (
    params.storeLatitude != null &&
    params.storeLongitude != null &&
    params.customerLatitude != null &&
    params.customerLongitude != null
  ) {
    distanceKm = calculateDistanceKm(
      params.storeLatitude,
      params.storeLongitude,
      params.customerLatitude,
      params.customerLongitude
    );
  }

  if (freeMin > 0 && params.subtotal >= freeMin) {
    return { deliveryFee: 0, distanceKm, isFreeDelivery: true };
  }

  if (distanceKm !== null && perKm >= 0) {
    const kmFee = Math.round(distanceKm * perKm);
    return {
      deliveryFee: Math.max(baseCharge, kmFee),
      distanceKm,
      isFreeDelivery: kmFee === 0 && baseCharge === 0,
    };
  }

  return {
    deliveryFee: baseCharge,
    distanceKm,
    isFreeDelivery: baseCharge === 0,
  };
}
