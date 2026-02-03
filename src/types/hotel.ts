// Hotel Management System Types

export type RoomType = 'VIP' | 'Deluxe' | 'Standard';
export type RoomStatus = 'Available' | 'Occupied' | 'Maintenance' | 'Reserved';
export type BookingStatus = 'Active' | 'CheckedOut' | 'Cancelled';
export type OrderStatus = 'Pending' | 'Preparing' | 'Delivered' | 'Cancelled';

export interface Room {
  id: string;
  number: string;
  type: RoomType;
  floor: number;
  status: RoomStatus;
  pricePerNight: number;
  amenities: string[];
  capacity: number;
  description: string;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  idType: 'Passport' | 'DriversLicense' | 'NationalID';
  idNumber: string;
  nationality: string;
}

export interface Booking {
  id: string;
  guestId: string;
  guest: Guest;
  roomId: string;
  room: Room;
  checkInDate: string;
  checkOutDate: string;
  status: BookingStatus;
  totalAmount: number;
  paidAmount: number;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'Appetizer' | 'MainCourse' | 'Dessert' | 'Beverage' | 'Snacks';
  isAvailable: boolean;
  image?: string;
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
  subtotal: number;
}

export interface FoodOrder {
  id: string;
  bookingId: string;
  roomNumber: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  notes?: string;
  createdAt: string;
  deliveredAt?: string;
}

export interface Invoice {
  id: string;
  bookingId: string;
  guest: Guest;
  room: Room;
  checkInDate: string;
  checkOutDate: string;
  roomCharges: number;
  foodCharges: number;
  taxAmount: number;
  totalAmount: number;
  foodOrders: FoodOrder[];
  generatedAt: string;
}

export interface DashboardStats {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  maintenanceRooms: number;
  todayCheckIns: number;
  todayCheckOuts: number;
  totalRevenue: number;
  pendingOrders: number;
}
