import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ordersApi } from '@/services/api';
import { FoodOrder, OrderStatus } from '@/types/hotel';
import { Clock, ChefHat, Truck, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const statusConfig: Record<OrderStatus, { icon: React.ReactNode; color: string; label: string }> = {
  Pending: { icon: <Clock className="h-4 w-4" />, color: 'bg-warning/20 text-warning border-warning/30', label: 'Pending' },
  Preparing: { icon: <ChefHat className="h-4 w-4" />, color: 'bg-primary/20 text-primary border-primary/30', label: 'Preparing' },
  Delivered: { icon: <CheckCircle className="h-4 w-4" />, color: 'bg-success/20 text-success border-success/30', label: 'Delivered' },
  Cancelled: { icon: <XCircle className="h-4 w-4" />, color: 'bg-destructive/20 text-destructive border-destructive/30', label: 'Cancelled' },
};

const Orders = () => {
  const [orders, setOrders] = useState<FoodOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await ordersApi.getAll();
        setOrders(data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const updatedOrder = await ordersApi.updateStatus(orderId, status);
      setOrders(orders.map(o => o.id === orderId ? updatedOrder : o));
      toast({
        title: 'Order Updated',
        description: `Order status changed to ${status}.`
      });
    } catch (error) {
      console.error('Error updating order:', error);
      toast({
        title: 'Error',
        description: 'Failed to update order status.',
        variant: 'destructive'
      });
    }
  };

  if (loading) {
    return (
      <MainLayout title="Orders" subtitle="Kitchen order management">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  const pendingOrders = orders.filter(o => o.status === 'Pending' || o.status === 'Preparing');
  const completedOrders = orders.filter(o => o.status === 'Delivered' || o.status === 'Cancelled');

  return (
    <MainLayout title="Orders" subtitle="Manage food orders and kitchen queue">
      <div className="space-y-6 animate-fade-in">
        {/* Summary */}
        <div className="flex gap-4 flex-wrap">
          {Object.entries(statusConfig).map(([status, config]) => {
            const count = orders.filter(o => o.status === status).length;
            return (
              <Badge key={status} variant="outline" className={cn('px-4 py-2 gap-2', config.color)}>
                {config.icon}
                {config.label}: {count}
              </Badge>
            );
          })}
        </div>

        {/* Active Orders */}
        <div className="space-y-4">
          <h2 className="font-serif text-xl font-semibold">Active Orders</h2>
          {pendingOrders.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No active orders at the moment.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {pendingOrders.map((order) => (
                <Card key={order.id} className="overflow-hidden transition-all duration-300 hover:shadow-elegant">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                          <Truck className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-lg">Room {order.roomNumber}</p>
                          <p className="text-sm text-muted-foreground">Order #{order.id}</p>
                        </div>
                      </div>
                      <Badge className={cn('border', statusConfig[order.status].color)}>
                        {statusConfig[order.status].icon}
                        <span className="ml-1">{order.status}</span>
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-4">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span>{item.menuItem.name} x{item.quantity}</span>
                          <span className="text-muted-foreground">₹{item.subtotal.toFixed(2)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-semibold pt-2 border-t">
                        <span>Total</span>
                        <span>₹{order.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {order.status === 'Pending' && (
                        <Button 
                          onClick={() => updateOrderStatus(order.id, 'Preparing')}
                          className="flex-1"
                          variant="outline"
                        >
                          <ChefHat className="h-4 w-4 mr-2" />
                          Start Preparing
                        </Button>
                      )}
                      {order.status === 'Preparing' && (
                        <Button 
                          onClick={() => updateOrderStatus(order.id, 'Delivered')}
                          className="flex-1 bg-success text-success-foreground hover:bg-success/90"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark Delivered
                        </Button>
                      )}
                      {(order.status === 'Pending' || order.status === 'Preparing') && (
                        <Button 
                          onClick={() => updateOrderStatus(order.id, 'Cancelled')}
                          variant="destructive"
                          size="icon"
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground mt-3">
                      Ordered at {new Date(order.createdAt).toLocaleTimeString()}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Completed Orders */}
        <div className="space-y-4">
          <h2 className="font-serif text-xl font-semibold">Completed Orders</h2>
          {completedOrders.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No completed orders yet.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {completedOrders.map((order) => (
                <Card key={order.id} className="opacity-75 hover:opacity-100 transition-opacity">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <p className="font-medium">Room {order.roomNumber}</p>
                        <span className="text-muted-foreground">•</span>
                        <p className="text-sm text-muted-foreground">{order.items.length} items</p>
                        <span className="text-muted-foreground">•</span>
                        <p className="text-sm font-medium">₹{order.totalAmount.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge className={cn('border', statusConfig[order.status].color)}>
                          {order.status}
                        </Badge>
                        {order.deliveredAt && (
                          <p className="text-xs text-muted-foreground">
                            {new Date(order.deliveredAt).toLocaleTimeString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Orders;
