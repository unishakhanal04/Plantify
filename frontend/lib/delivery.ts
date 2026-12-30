export const DELIVERY_CHARGE = 100;
export const FREE_DELIVERY_FROM = 2000;

export const deliveryCharge = (subtotal: number) => (subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_CHARGE);
