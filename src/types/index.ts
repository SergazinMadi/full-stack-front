// Enums
export const OrderStatus = {
  CREATED: 'CREATED',
  ASSIGNED_TO_DRIVER: 'ASSIGNED_TO_DRIVER',
  PICKUP_IN_PROGRESS: 'PICKUP_IN_PROGRESS',
  PICKED_UP: 'PICKED_UP',
  IN_TRANSIT: 'IN_TRANSIT',
  AT_PICKUP_POINT: 'AT_PICKUP_POINT',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  RETURNED_TO_SENDER: 'RETURNED_TO_SENDER',
  CANCELLED: 'CANCELLED',
  LOST: 'LOST',
  DAMAGED: 'DAMAGED',
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export const PickupPointType = {
  WAREHOUSE: 'WAREHOUSE',
  RETAIL_STORE: 'RETAIL_STORE',
  POST_OFFICE: 'POST_OFFICE',
  COURIER_OFFICE: 'COURIER_OFFICE',
  MOBILE_POINT: 'MOBILE_POINT',
  HOME_DELIVERY: 'HOME_DELIVERY',
} as const;

export type PickupPointType = typeof PickupPointType[keyof typeof PickupPointType];

export const ProductStatus = {
  CREATED: 'CREATED',
  READY_FOR_PICKUP: 'READY_FOR_PICKUP',
  IN_TRANSIT: 'IN_TRANSIT',
  AT_PICKUP_POINT: 'AT_PICKUP_POINT',
  DELIVERED: 'DELIVERED',
  RETURNED: 'RETURNED',
  LOST: 'LOST',
  DAMAGED: 'DAMAGED',
} as const;

export type ProductStatus = typeof ProductStatus[keyof typeof ProductStatus];

export const ProductCategory = {
  DOCUMENTS: 'DOCUMENTS',
  CLOTHING: 'CLOTHING',
  ELECTRONICS: 'ELECTRONICS',
  FOOD: 'FOOD',
  MEDICINE: 'MEDICINE',
  FRAGILE: 'FRAGILE',
  VALUABLES: 'VALUABLES',
  FURNITURE: 'FURNITURE',
  APPLIANCES: 'APPLIANCES',
  BOOKS: 'BOOKS',
  OTHER: 'OTHER',
} as const;

export type ProductCategory = typeof ProductCategory[keyof typeof ProductCategory];

export const UserRole = {
  CLIENT: 'CLIENT',
  COURIER: 'COURIER',
  DRIVER: 'DRIVER',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export const PaymentMethod = {
  CASH: 'CASH',
  CARD: 'CARD',
  BANK_TRANSFER: 'BANK_TRANSFER',
  ELECTRONIC_WALLET: 'ELECTRONIC_WALLET',
  CRYPTO: 'CRYPTO',
} as const;

export type PaymentMethod = typeof PaymentMethod[keyof typeof PaymentMethod];

// DTOs
export interface CityDto {
  id: number;
  name: string;
  country: string;
}

export interface CityCreateDto {
  name: string;
  country: string;
}

export interface OrderDto {
  id: number;
  orderNumber: string;
  driverId: number | null;
  fromPointId: number;
  toPointId: number;
  status: OrderStatus;
  pickupDatePlanned: string;
  pickupDateActual: string | null;
  deliveryDatePlanned: string;
  deliveryDateActual: string | null;
  arrivedAtPickupPoint: string | null;
  deliveryCost: number;
  isPaid: boolean;
  paymentMethod: PaymentMethod;
  notes: string | null;
  specialInstructions: string | null;
  currentLocation: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderCreateDto {
  driverId: number;
  fromPointId: number;
  toPointId: number;
  pickupDatePlanned: string;
  deliveryDatePlanned: string;
  deliveryCost: number;
  paymentMethod: PaymentMethod;
  notes?: string;
  specialInstructions?: string;
}

export interface OrderUpdateDto {
  driverId?: number;
  fromPointId?: number;
  toPointId?: number;
  status?: OrderStatus;
  pickupDatePlanned?: string;
  pickupDateActual?: string;
  deliveryDatePlanned?: string;
  deliveryDateActual?: string;
  arrivedAtPickupPoint?: string;
  deliveryCost?: number;
  isPaid?: boolean;
  paymentMethod?: PaymentMethod;
  notes?: string;
  specialInstructions?: string;
  currentLocation?: string;
}

export interface PickupPointDto {
  id: number;
  name: string;
  address: string;
  cityId: number;
  phone: string;
  workingHours: string;
  latitude: number;
  longitude: number;
  maxCapacity: number;
  currentLoad: number;
  maxPackageWeight: number;
  hasColdStorage: boolean;
  isActive: boolean;
  type: PickupPointType;
  managerId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface PickupPointCreateDto {
  name: string;
  address: string;
  cityId: number;
  phone: string;
  workingHours: string;
  latitude: number;
  longitude: number;
  maxCapacity: number;
  maxPackageWeight: number;
  hasColdStorage: boolean;
  type: PickupPointType;
  managerId?: number;
}

export interface PickupPointUpdateDto {
  name?: string;
  address?: string;
  cityId?: number;
  phone?: string;
  workingHours?: string;
  latitude?: number;
  longitude?: number;
  maxCapacity?: number;
  maxPackageWeight?: number;
  hasColdStorage?: boolean;
  isActive?: boolean;
  type?: PickupPointType;
  managerId?: number;
}

export interface ProductDto {
  id: number;
  name: string;
  description: string | null;
  weight: number;
  length: number;
  width: number;
  height: number;
  category: ProductCategory;
  statusHistoryIds: number[];
  isFragile: boolean;
  requiresColdStorage: boolean;
  isValuable: boolean;
  declaredValue: number | null;
  senderId: number;
  receiverId: number;
  orderId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductCreateDto {
  name: string;
  description?: string;
  weight: number;
  length: number;
  width: number;
  height: number;
  category: ProductCategory;
  isFragile: boolean;
  requiresColdStorage: boolean;
  isValuable: boolean;
  receiverId: number;
}

export interface ProductUpdateDto {
  name?: string;
  description?: string;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  category?: ProductCategory;
  isFragile?: boolean;
  requiresColdStorage?: boolean;
  isValuable?: boolean;
  declaredValue?: number;
  receiverId?: number;
  orderId?: number;
}

// Auth
export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export interface LoginDto {
  username?: string;
  email?: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  message: string;
}

export interface UserProfile {
  sub: string;
  roles: string[];
  [key: string]: unknown;
}

// Error
export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}

