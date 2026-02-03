// Mock API Service for Hotel Management System
import { Room, Guest, Booking, MenuItem, FoodOrder, Invoice, DashboardStats } from '@/types/hotel';
import { mockRooms, mockGuests, mockBookings, mockMenuItems, mockFoodOrders, mockDashboardStats } from '@/data/mockData';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Room APIs
export const roomsApi = {
  getAll: async (): Promise<Room[]> => {
    await delay(300);
    return [...mockRooms];
  },

  getById: async (id: string): Promise<Room | undefined> => {
    await delay(200);
    return mockRooms.find(room => room.id === id);
  },

  getAvailable: async (): Promise<Room[]> => {
    await delay(300);
    return mockRooms.filter(room => room.status === 'Available');
  },

  create: async (room: Omit<Room, 'id'>): Promise<Room> => {
    await delay(400);
    const newRoom: Room = {
      ...room,
      id: `${Date.now()}`
    };
    mockRooms.push(newRoom);
    return newRoom;
  },

  update: async (id: string, updates: Partial<Omit<Room, 'id'>>): Promise<Room> => {
    await delay(400);
    const room = mockRooms.find(r => r.id === id);
    if (room) {
      Object.assign(room, updates);
      return room;
    }
    throw new Error('Room not found');
  },

  updateStatus: async (id: string, status: Room['status']): Promise<Room> => {
    await delay(300);
    const room = mockRooms.find(r => r.id === id);
    if (room) {
      room.status = status;
      return room;
    }
    throw new Error('Room not found');
  }
};

// Guest APIs
export const guestsApi = {
  getAll: async (): Promise<Guest[]> => {
    await delay(300);
    return [...mockGuests];
  },
  
  getById: async (id: string): Promise<Guest | undefined> => {
    await delay(200);
    return mockGuests.find(guest => guest.id === id);
  },
  
  create: async (guest: Omit<Guest, 'id'>): Promise<Guest> => {
    await delay(400);
    const newGuest: Guest = {
      ...guest,
      id: `guest_${Date.now()}`
    };
    mockGuests.push(newGuest);
    return newGuest;
  }
};

// Booking APIs
export const bookingsApi = {
  getAll: async (): Promise<Booking[]> => {
    await delay(300);
    return [...mockBookings];
  },
  
  getActive: async (): Promise<Booking[]> => {
    await delay(300);
    return mockBookings.filter(booking => booking.status === 'Active');
  },
  
  getById: async (id: string): Promise<Booking | undefined> => {
    await delay(200);
    return mockBookings.find(booking => booking.id === id);
  },
  
  create: async (booking: Omit<Booking, 'id' | 'createdAt'>): Promise<Booking> => {
    await delay(400);
    const newBooking: Booking = {
      ...booking,
      id: `BK${String(mockBookings.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString()
    };
    mockBookings.push(newBooking);
    return newBooking;
  },
  
  checkOut: async (id: string): Promise<Booking> => {
    await delay(300);
    const booking = mockBookings.find(b => b.id === id);
    if (booking) {
      booking.status = 'CheckedOut';
      return booking;
    }
    throw new Error('Booking not found');
  }
};

// Menu APIs
export const menuApi = {
  getAll: async (): Promise<MenuItem[]> => {
    await delay(300);
    return [...mockMenuItems];
  },

  getByCategory: async (category: MenuItem['category']): Promise<MenuItem[]> => {
    await delay(200);
    return mockMenuItems.filter(item => item.category === category);
  },

  create: async (item: Omit<MenuItem, 'id'>): Promise<MenuItem> => {
    await delay(400);
    const newItem: MenuItem = {
      ...item,
      id: `m${Date.now()}`
    };
    mockMenuItems.push(newItem);
    return newItem;
  }
};

// Food Order APIs
export const ordersApi = {
  getAll: async (): Promise<FoodOrder[]> => {
    await delay(300);
    return [...mockFoodOrders];
  },
  
  getByBooking: async (bookingId: string): Promise<FoodOrder[]> => {
    await delay(200);
    return mockFoodOrders.filter(order => order.bookingId === bookingId);
  },
  
  getPending: async (): Promise<FoodOrder[]> => {
    await delay(200);
    return mockFoodOrders.filter(order => order.status === 'Pending' || order.status === 'Preparing');
  },
  
  create: async (order: Omit<FoodOrder, 'id' | 'createdAt'>): Promise<FoodOrder> => {
    await delay(400);
    const newOrder: FoodOrder = {
      ...order,
      id: `FO${String(mockFoodOrders.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString()
    };
    mockFoodOrders.push(newOrder);
    return newOrder;
  },
  
  updateStatus: async (id: string, status: FoodOrder['status']): Promise<FoodOrder> => {
    await delay(300);
    const order = mockFoodOrders.find(o => o.id === id);
    if (order) {
      order.status = status;
      if (status === 'Delivered') {
        order.deliveredAt = new Date().toISOString();
      }
      return order;
    }
    throw new Error('Order not found');
  }
};

// Invoice APIs
export const invoiceApi = {
  generate: async (bookingId: string): Promise<Invoice> => {
    await delay(500);
    const booking = mockBookings.find(b => b.id === bookingId);
    if (!booking) throw new Error('Booking not found');
    
    const foodOrders = mockFoodOrders.filter(o => o.bookingId === bookingId);
    const foodCharges = foodOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    
    const checkIn = new Date(booking.checkInDate);
    const checkOut = new Date(booking.checkOutDate);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    const roomCharges = nights * booking.room.pricePerNight;
    
    const subtotal = roomCharges + foodCharges;
    const taxAmount = subtotal * 0.12; // 12% tax
    
    const invoice: Invoice = {
      id: `INV${bookingId}`,
      bookingId,
      guest: booking.guest,
      room: booking.room,
      checkInDate: booking.checkInDate,
      checkOutDate: booking.checkOutDate,
      roomCharges,
      foodCharges,
      taxAmount,
      totalAmount: subtotal + taxAmount,
      foodOrders,
      generatedAt: new Date().toISOString()
    };
    
    return invoice;
  }
};

// Dashboard APIs
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    await delay(300);
    return { ...mockDashboardStats };
  }
};
