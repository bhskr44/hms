import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { bookingsApi, roomsApi, guestsApi } from '@/services/api';
import { Booking, Room, Guest } from '@/types/hotel';
import { CalendarCheck, Plus, User, BedDouble, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const statusColors = {
  Active: 'bg-success/20 text-success border-success/30',
  CheckedOut: 'bg-muted text-muted-foreground border-muted',
  Cancelled: 'bg-destructive/20 text-destructive border-destructive/30',
};

const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const [newGuest, setNewGuest] = useState<Omit<Guest, 'id'>>({
    name: '',
    email: '',
    phone: '',
    address: '',
    idType: 'Passport',
    idNumber: '',
    nationality: ''
  });
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsData, roomsData] = await Promise.all([
          bookingsApi.getAll(),
          roomsApi.getAvailable()
        ]);
        setBookings(bookingsData);
        setRooms(roomsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCheckIn = async () => {
    if (!newGuest.name || !selectedRoomId || !checkInDate || !checkOutDate) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive'
      });
      return;
    }

    try {
      const guest = await guestsApi.create(newGuest);
      const room = rooms.find(r => r.id === selectedRoomId)!;
      
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
      const totalAmount = nights * room.pricePerNight;

      const booking = await bookingsApi.create({
        guestId: guest.id,
        guest,
        roomId: room.id,
        room,
        checkInDate,
        checkOutDate,
        status: 'Active',
        totalAmount,
        paidAmount: 0
      });

      await roomsApi.updateStatus(room.id, 'Occupied');
      
      setBookings([booking, ...bookings]);
      setRooms(rooms.filter(r => r.id !== room.id));
      setIsDialogOpen(false);
      
      // Reset form
      setNewGuest({
        name: '',
        email: '',
        phone: '',
        address: '',
        idType: 'Passport',
        idNumber: '',
        nationality: ''
      });
      setSelectedRoomId('');
      setCheckInDate('');
      setCheckOutDate('');

      toast({
        title: 'Check-In Successful',
        description: `${guest.name} has been checked into Room ${room.number}.`
      });
    } catch (error) {
      console.error('Error during check-in:', error);
      toast({
        title: 'Error',
        description: 'Failed to complete check-in. Please try again.',
        variant: 'destructive'
      });
    }
  };

  if (loading) {
    return (
      <MainLayout title="Bookings" subtitle="Manage guest bookings">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Bookings" subtitle="Manage check-ins, check-outs, and reservations">
      <div className="space-y-6 animate-fade-in">
        {/* Actions */}
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            <Badge variant="outline" className="px-4 py-2">
              Total: {bookings.length}
            </Badge>
            <Badge className="bg-success/20 text-success border-0 px-4 py-2">
              Active: {bookings.filter(b => b.status === 'Active').length}
            </Badge>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <Plus className="h-4 w-4 mr-2" />
                New Check-In
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Guest Check-In</DialogTitle>
              </DialogHeader>
              
              <div className="grid gap-6 py-4">
                {/* Guest Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Guest Information
                  </h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Full Name *</Label>
                      <Input 
                        value={newGuest.name}
                        onChange={(e) => setNewGuest({...newGuest, name: e.target.value})}
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input 
                        type="email"
                        value={newGuest.email}
                        onChange={(e) => setNewGuest({...newGuest, email: e.target.value})}
                        placeholder="john@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone</Label>
                      <Input 
                        value={newGuest.phone}
                        onChange={(e) => setNewGuest({...newGuest, phone: e.target.value})}
                        placeholder="+1 555-0123"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Nationality</Label>
                      <Input 
                        value={newGuest.nationality}
                        onChange={(e) => setNewGuest({...newGuest, nationality: e.target.value})}
                        placeholder="American"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>ID Type</Label>
                      <Select 
                        value={newGuest.idType} 
                        onValueChange={(value: Guest['idType']) => setNewGuest({...newGuest, idType: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Passport">Passport</SelectItem>
                          <SelectItem value="DriversLicense">Driver's License</SelectItem>
                          <SelectItem value="NationalID">National ID</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>ID Number *</Label>
                      <Input 
                        value={newGuest.idNumber}
                        onChange={(e) => setNewGuest({...newGuest, idNumber: e.target.value})}
                        placeholder="AB123456"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Address</Label>
                      <Input 
                        value={newGuest.address}
                        onChange={(e) => setNewGuest({...newGuest, address: e.target.value})}
                        placeholder="123 Main Street, City, Country"
                      />
                    </div>
                  </div>
                </div>

                {/* Room Selection */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <BedDouble className="h-4 w-4" />
                    Room Selection
                  </h3>
                  <Select value={selectedRoomId} onValueChange={setSelectedRoomId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a room" />
                    </SelectTrigger>
                    <SelectContent>
                      {rooms.map(room => (
                        <SelectItem key={room.id} value={room.id}>
                          Room {room.number} - {room.type} (${room.pricePerNight}/night)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Dates */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Stay Duration
                  </h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Check-In Date *</Label>
                      <Input 
                        type="date"
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Check-Out Date *</Label>
                      <Input 
                        type="date"
                        value={checkOutDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={handleCheckIn} className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
                  Complete Check-In
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Bookings List */}
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking.id} className="transition-all duration-300 hover:shadow-elegant">
              <CardContent className="p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground font-semibold">
                      {booking.guest.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg text-foreground">{booking.guest.name}</h3>
                      <p className="text-sm text-muted-foreground">{booking.guest.email}</p>
                      <p className="text-sm text-muted-foreground">Booking ID: {booking.id}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 flex-wrap">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Room</p>
                      <p className="font-semibold">{booking.room.number} ({booking.room.type})</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Check-In</p>
                      <p className="font-semibold">{new Date(booking.checkInDate).toLocaleDateString()}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Check-Out</p>
                      <p className="font-semibold">{new Date(booking.checkOutDate).toLocaleDateString()}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Total</p>
                      <p className="font-semibold text-lg">${booking.totalAmount}</p>
                    </div>
                    <Badge className={cn('border', statusColors[booking.status])}>
                      {booking.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {bookings.length === 0 && (
          <div className="text-center py-12">
            <CalendarCheck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No bookings found.</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Bookings;
