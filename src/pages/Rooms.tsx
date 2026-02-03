import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { roomsApi } from '@/services/api';
import { Room, RoomType, RoomStatus } from '@/types/hotel';
import { BedDouble, Users, Wifi, Tv, Coffee, Bath, Star, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

const amenityIcons: Record<string, React.ReactNode> = {
  'WiFi': <Wifi className="h-4 w-4" />,
  'Smart TV': <Tv className="h-4 w-4" />,
  'TV': <Tv className="h-4 w-4" />,
  'Coffee Maker': <Coffee className="h-4 w-4" />,
  'Jacuzzi': <Bath className="h-4 w-4" />,
};

const statusColors: Record<RoomStatus, string> = {
  Available: 'bg-success/20 text-success border-success/30',
  Occupied: 'bg-primary/20 text-primary border-primary/30',
  Reserved: 'bg-secondary/20 text-secondary-foreground border-secondary/30',
  Maintenance: 'bg-warning/20 text-warning border-warning/30',
};

const typeColors: Record<RoomType, string> = {
  VIP: 'bg-secondary text-secondary-foreground',
  Deluxe: 'bg-primary text-primary-foreground',
  Standard: 'bg-muted text-muted-foreground',
};

const Rooms = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filteredRooms, setFilteredRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const data = await roomsApi.getAll();
        setRooms(data);
        setFilteredRooms(data);
      } catch (error) {
        console.error('Error fetching rooms:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  useEffect(() => {
    let result = rooms;
    
    if (searchTerm) {
      result = result.filter(room => 
        room.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        room.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (typeFilter !== 'all') {
      result = result.filter(room => room.type === typeFilter);
    }
    
    if (statusFilter !== 'all') {
      result = result.filter(room => room.status === statusFilter);
    }
    
    setFilteredRooms(result);
  }, [rooms, searchTerm, typeFilter, statusFilter]);

  if (loading) {
    return (
      <MainLayout title="Rooms" subtitle="Manage hotel rooms">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Rooms" subtitle="Manage hotel rooms and availability">
      <div className="space-y-6 animate-fade-in">
        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search rooms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Room Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="VIP">VIP</SelectItem>
                  <SelectItem value="Deluxe">Deluxe</SelectItem>
                  <SelectItem value="Standard">Standard</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="Occupied">Occupied</SelectItem>
                  <SelectItem value="Reserved">Reserved</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Rooms Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredRooms.map((room) => (
            <Card key={room.id} className="overflow-hidden transition-all duration-300 hover:shadow-elegant group">
              <CardHeader className="relative pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                      <BedDouble className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="flex items-center gap-2 font-serif text-xl">
                        Room {room.number}
                        {room.type === 'VIP' && <Star className="h-4 w-4 fill-secondary text-secondary" />}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">Floor {room.floor}</p>
                    </div>
                  </div>
                  <Badge className={cn('border', typeColors[room.type])}>
                    {room.type}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">{room.description}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>Max {room.capacity} guests</span>
                  </div>
                  <p className="text-lg font-bold text-foreground">
                    ${room.pricePerNight}
                    <span className="text-sm font-normal text-muted-foreground">/night</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {room.amenities.slice(0, 4).map((amenity) => (
                    <Badge key={amenity} variant="outline" className="text-xs font-normal">
                      {amenityIcons[amenity] || null}
                      <span className="ml-1">{amenity}</span>
                    </Badge>
                  ))}
                  {room.amenities.length > 4 && (
                    <Badge variant="outline" className="text-xs font-normal">
                      +{room.amenities.length - 4} more
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <Badge className={cn('border', statusColors[room.status])}>
                    {room.status}
                  </Badge>
                  <Button variant="outline" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredRooms.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No rooms found matching your criteria.</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Rooms;
