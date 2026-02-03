import { Room, Guest, Booking, MenuItem, FoodOrder, DashboardStats } from '@/types/hotel';

export const mockRooms: Room[] = [
  {
    id: '1',
    number: '101',
    type: 'VIP',
    floor: 1,
    status: 'Available',
    pricePerNight: 500,
    amenities: ['King Bed', 'Jacuzzi', 'Mini Bar', 'Ocean View', 'Room Service', 'Smart TV', 'Private Balcony'],
    capacity: 2,
    description: 'Luxurious VIP suite with stunning ocean views and premium amenities.'
  },
  {
    id: '2',
    number: '102',
    type: 'VIP',
    floor: 1,
    status: 'Occupied',
    pricePerNight: 550,
    amenities: ['King Bed', 'Jacuzzi', 'Mini Bar', 'City View', 'Room Service', 'Smart TV', 'Private Terrace'],
    capacity: 2,
    description: 'Executive VIP suite with panoramic city views and exclusive services.'
  },
  {
    id: '3',
    number: '201',
    type: 'Deluxe',
    floor: 2,
    status: 'Available',
    pricePerNight: 300,
    amenities: ['Queen Bed', 'Mini Bar', 'Garden View', 'Smart TV', 'Coffee Maker'],
    capacity: 2,
    description: 'Spacious deluxe room with modern amenities and garden views.'
  },
  {
    id: '4',
    number: '202',
    type: 'Deluxe',
    floor: 2,
    status: 'Reserved',
    pricePerNight: 320,
    amenities: ['Queen Bed', 'Mini Bar', 'Pool View', 'Smart TV', 'Coffee Maker', 'Work Desk'],
    capacity: 2,
    description: 'Comfortable deluxe room overlooking the pool area.'
  },
  {
    id: '5',
    number: '301',
    type: 'Standard',
    floor: 3,
    status: 'Available',
    pricePerNight: 150,
    amenities: ['Double Bed', 'TV', 'Air Conditioning', 'WiFi'],
    capacity: 2,
    description: 'Cozy standard room perfect for budget-conscious travelers.'
  },
  {
    id: '6',
    number: '302',
    type: 'Standard',
    floor: 3,
    status: 'Occupied',
    pricePerNight: 150,
    amenities: ['Twin Beds', 'TV', 'Air Conditioning', 'WiFi'],
    capacity: 2,
    description: 'Clean and comfortable standard room with twin beds.'
  },
  {
    id: '7',
    number: '303',
    type: 'Standard',
    floor: 3,
    status: 'Maintenance',
    pricePerNight: 150,
    amenities: ['Double Bed', 'TV', 'Air Conditioning', 'WiFi'],
    capacity: 2,
    description: 'Standard room currently under maintenance.'
  },
  {
    id: '8',
    number: '103',
    type: 'VIP',
    floor: 1,
    status: 'Available',
    pricePerNight: 600,
    amenities: ['King Bed', 'Jacuzzi', 'Mini Bar', 'Ocean View', 'Room Service', 'Smart TV', 'Private Pool'],
    capacity: 4,
    description: 'Ultimate VIP suite with private pool and premium concierge service.'
  },
];

export const mockGuests: Guest[] = [
  {
    id: '1',
    name: 'John Anderson',
    email: 'john.anderson@email.com',
    phone: '+1 555-0123',
    address: '123 Main Street, New York, NY 10001',
    idType: 'Passport',
    idNumber: 'US123456789',
    nationality: 'American'
  },
  {
    id: '2',
    name: 'Emma Williams',
    email: 'emma.williams@email.com',
    phone: '+44 7700 900123',
    address: '45 Oxford Road, London, UK',
    idType: 'Passport',
    idNumber: 'GB987654321',
    nationality: 'British'
  },
];

export const mockBookings: Booking[] = [
  {
    id: 'BK001',
    guestId: '1',
    guest: mockGuests[0],
    roomId: '2',
    room: mockRooms[1],
    checkInDate: '2024-02-01',
    checkOutDate: '2024-02-05',
    status: 'Active',
    totalAmount: 2200,
    paidAmount: 1000,
    createdAt: '2024-01-28T10:30:00Z'
  },
  {
    id: 'BK002',
    guestId: '2',
    guest: mockGuests[1],
    roomId: '6',
    room: mockRooms[5],
    checkInDate: '2024-02-02',
    checkOutDate: '2024-02-04',
    status: 'Active',
    totalAmount: 300,
    paidAmount: 300,
    createdAt: '2024-01-30T14:00:00Z'
  },
];

export const mockMenuItems: MenuItem[] = [
  {
    id: 'm1',
    name: 'Caesar Salad',
    description: 'Fresh romaine lettuce with parmesan, croutons, and caesar dressing',
    price: 12,
    category: 'Appetizer',
    isAvailable: true
  },
  {
    id: 'm2',
    name: 'Grilled Salmon',
    description: 'Atlantic salmon with herb butter, served with seasonal vegetables',
    price: 28,
    category: 'MainCourse',
    isAvailable: true
  },
  {
    id: 'm3',
    name: 'Beef Tenderloin',
    description: 'Premium cut beef with red wine reduction and truffle mashed potatoes',
    price: 45,
    category: 'MainCourse',
    isAvailable: true
  },
  {
    id: 'm4',
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with molten center, served with vanilla ice cream',
    price: 14,
    category: 'Dessert',
    isAvailable: true
  },
  {
    id: 'm5',
    name: 'Fresh Fruit Platter',
    description: 'Seasonal fruits beautifully arranged',
    price: 18,
    category: 'Dessert',
    isAvailable: true
  },
  {
    id: 'm6',
    name: 'Premium Coffee',
    description: 'Freshly brewed arabica coffee',
    price: 6,
    category: 'Beverage',
    isAvailable: true
  },
  {
    id: 'm7',
    name: 'Fresh Orange Juice',
    description: 'Freshly squeezed orange juice',
    price: 8,
    category: 'Beverage',
    isAvailable: true
  },
  {
    id: 'm8',
    name: 'Club Sandwich',
    description: 'Triple-decker with chicken, bacon, lettuce, tomato, and mayo',
    price: 16,
    category: 'Snacks',
    isAvailable: true
  },
  {
    id: 'm9',
    name: 'Margherita Pizza',
    description: 'Classic pizza with tomato sauce, mozzarella, and fresh basil',
    price: 22,
    category: 'MainCourse',
    isAvailable: true
  },
  {
    id: 'm10',
    name: 'Tiramisu',
    description: 'Italian classic with espresso-soaked ladyfingers and mascarpone',
    price: 12,
    category: 'Dessert',
    isAvailable: true
  },
];

export const mockFoodOrders: FoodOrder[] = [
  {
    id: 'FO001',
    bookingId: 'BK001',
    roomNumber: '102',
    items: [
      { menuItem: mockMenuItems[1], quantity: 2, subtotal: 56 },
      { menuItem: mockMenuItems[5], quantity: 2, subtotal: 12 },
    ],
    status: 'Delivered',
    totalAmount: 68,
    createdAt: '2024-02-01T19:30:00Z',
    deliveredAt: '2024-02-01T20:15:00Z'
  },
  {
    id: 'FO002',
    bookingId: 'BK001',
    roomNumber: '102',
    items: [
      { menuItem: mockMenuItems[0], quantity: 1, subtotal: 12 },
      { menuItem: mockMenuItems[3], quantity: 1, subtotal: 14 },
    ],
    status: 'Pending',
    totalAmount: 26,
    createdAt: '2024-02-02T12:00:00Z',
  },
];

export const mockDashboardStats: DashboardStats = {
  totalRooms: 8,
  occupiedRooms: 2,
  availableRooms: 4,
  maintenanceRooms: 1,
  todayCheckIns: 3,
  todayCheckOuts: 1,
  totalRevenue: 45680,
  pendingOrders: 2
};
