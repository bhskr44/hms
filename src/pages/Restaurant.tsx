import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { menuApi, bookingsApi, ordersApi } from '@/services/api';
import { MenuItem, Booking, OrderItem } from '@/types/hotel';
import { UtensilsCrossed, Plus, Minus, ShoppingCart, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const categoryLabels = {
  Appetizer: 'Appetizers',
  MainCourse: 'Main Course',
  Dessert: 'Desserts',
  Beverage: 'Beverages',
  Snacks: 'Snacks'
};

const Restaurant = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [menuData, bookingsData] = await Promise.all([
          menuApi.getAll(),
          bookingsApi.getActive()
        ]);
        setMenuItems(menuData);
        setActiveBookings(bookingsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const addToCart = (item: MenuItem) => {
    const existingItem = cart.find(c => c.menuItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(c => 
        c.menuItem.id === item.id 
          ? { ...c, quantity: c.quantity + 1, subtotal: (c.quantity + 1) * c.menuItem.price }
          : c
      ));
    } else {
      setCart([...cart, { menuItem: item, quantity: 1, subtotal: item.price }]);
    }
  };

  const removeFromCart = (itemId: string) => {
    const existingItem = cart.find(c => c.menuItem.id === itemId);
    if (existingItem && existingItem.quantity > 1) {
      setCart(cart.map(c => 
        c.menuItem.id === itemId 
          ? { ...c, quantity: c.quantity - 1, subtotal: (c.quantity - 1) * c.menuItem.price }
          : c
      ));
    } else {
      setCart(cart.filter(c => c.menuItem.id !== itemId));
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

  const handlePlaceOrder = async () => {
    if (!selectedBookingId || cart.length === 0) {
      toast({
        title: 'Cannot Place Order',
        description: 'Please select a room and add items to cart.',
        variant: 'destructive'
      });
      return;
    }

    try {
      const booking = activeBookings.find(b => b.id === selectedBookingId)!;
      await ordersApi.create({
        bookingId: selectedBookingId,
        roomNumber: booking.room.number,
        items: cart,
        status: 'Pending',
        totalAmount: cartTotal
      });

      toast({
        title: 'Order Placed',
        description: `Order for Room ${booking.room.number} has been sent to kitchen.`
      });

      setCart([]);
      setSelectedBookingId('');
      setIsOrderDialogOpen(false);
    } catch (error) {
      console.error('Error placing order:', error);
      toast({
        title: 'Error',
        description: 'Failed to place order. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const categories = [...new Set(menuItems.map(item => item.category))];

  if (loading) {
    return (
      <MainLayout title="Restaurant" subtitle="Room service menu">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Restaurant" subtitle="Room service and food orders">
      <div className="space-y-6 animate-fade-in">
        {/* Cart Summary */}
        <Card className="border-secondary/30 bg-gradient-to-r from-secondary/5 to-secondary/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/20">
                  <ShoppingCart className="h-6 w-6 text-secondary-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Current Order</p>
                  <p className="text-sm text-muted-foreground">
                    {cart.length} items • ${cartTotal.toFixed(2)}
                  </p>
                </div>
              </div>
              
              <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                    disabled={cart.length === 0}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Place Order
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="font-serif text-xl">Complete Order</DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Select Room</label>
                      <Select value={selectedBookingId} onValueChange={setSelectedBookingId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select room" />
                        </SelectTrigger>
                        <SelectContent>
                          {activeBookings.map(booking => (
                            <SelectItem key={booking.id} value={booking.id}>
                              Room {booking.room.number} - {booking.guest.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="border-t pt-4 space-y-2">
                      <p className="font-medium">Order Summary</p>
                      {cart.map(item => (
                        <div key={item.menuItem.id} className="flex justify-between text-sm">
                          <span>{item.menuItem.name} x{item.quantity}</span>
                          <span>${item.subtotal.toFixed(2)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-semibold pt-2 border-t">
                        <span>Total</span>
                        <span>${cartTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <Button 
                      onClick={handlePlaceOrder}
                      className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                    >
                      Confirm Order
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {cart.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {cart.map(item => (
                  <Badge key={item.menuItem.id} variant="secondary" className="gap-2 py-1.5">
                    {item.menuItem.name} x{item.quantity}
                    <button onClick={() => removeFromCart(item.menuItem.id)} className="hover:text-destructive">
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Menu */}
        <Tabs defaultValue={categories[0]} className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
            {categories.map(category => (
              <TabsTrigger 
                key={category} 
                value={category}
                className="data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                {categoryLabels[category]}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map(category => (
            <TabsContent key={category} value={category} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {menuItems
                  .filter(item => item.category === category)
                  .map(item => {
                    const cartItem = cart.find(c => c.menuItem.id === item.id);
                    return (
                      <Card key={item.id} className="overflow-hidden transition-all duration-300 hover:shadow-elegant">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-foreground">{item.name}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                            </div>
                            <p className="text-lg font-bold text-secondary-foreground ml-4">${item.price}</p>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <Badge variant={item.isAvailable ? 'outline' : 'secondary'} className={cn(
                              item.isAvailable ? 'border-success/50 text-success' : 'bg-muted text-muted-foreground'
                            )}>
                              {item.isAvailable ? 'Available' : 'Unavailable'}
                            </Badge>
                            
                            {item.isAvailable && (
                              <div className="flex items-center gap-2">
                                {cartItem && (
                                  <>
                                    <Button 
                                      size="icon" 
                                      variant="outline"
                                      className="h-8 w-8"
                                      onClick={() => removeFromCart(item.id)}
                                    >
                                      <Minus className="h-4 w-4" />
                                    </Button>
                                    <span className="w-8 text-center font-medium">{cartItem.quantity}</span>
                                  </>
                                )}
                                <Button 
                                  size="icon"
                                  className="h-8 w-8 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                                  onClick={() => addToCart(item)}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default Restaurant;
