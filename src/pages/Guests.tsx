import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { guestsApi } from '@/services/api';
import { Guest } from '@/types/hotel';
import { User, Mail, Phone, MapPin, CreditCard } from 'lucide-react';

const Guests = () => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGuests = async () => {
      try {
        const data = await guestsApi.getAll();
        setGuests(data);
      } catch (error) {
        console.error('Error fetching guests:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchGuests();
  }, []);

  if (loading) {
    return (
      <MainLayout title="Guests" subtitle="Guest directory">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Guests" subtitle="Manage guest information and history">
      <div className="space-y-6 animate-fade-in">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {guests.map((guest) => (
            <Card key={guest.id} className="overflow-hidden transition-all duration-300 hover:shadow-elegant">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold text-lg">
                    {guest.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{guest.name}</h3>
                    <p className="text-sm text-muted-foreground">{guest.nationality}</p>
                  </div>
                </div>
                
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>{guest.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>{guest.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span className="line-clamp-1">{guest.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <CreditCard className="h-4 w-4" />
                    <span>{guest.idType}: {guest.idNumber}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {guests.length === 0 && (
          <div className="text-center py-12">
            <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No guests registered yet.</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Guests;
