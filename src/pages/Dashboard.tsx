import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  BedDouble, 
  Users, 
  DollarSign, 
  UtensilsCrossed,
  TrendingUp,
  Clock,
  ArrowRight
} from 'lucide-react';
import { dashboardApi, bookingsApi, ordersApi } from '@/services/api';
import { DashboardStats, Booking, FoodOrder } from '@/types/hotel';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [pendingOrders, setPendingOrders] = useState<FoodOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, bookingsData, ordersData] = await Promise.all([
          dashboardApi.getStats(),
          bookingsApi.getActive(),
          ordersApi.getPending()
        ]);
        setStats(statsData);
        setRecentBookings(bookingsData);
        setPendingOrders(ordersData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading || !stats) {
    return (
      <MainLayout title="Dashboard" subtitle="Welcome back, Admin">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Dashboard" subtitle="Welcome back, Admin">
      <div className="space-y-6 animate-fade-in">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Rooms"
            value={stats.totalRooms}
            icon={BedDouble}
            variant="default"
          />
          <StatsCard
            title="Occupied Rooms"
            value={stats.occupiedRooms}
            icon={Users}
            trend={{ value: 12, isPositive: true }}
            variant="success"
          />
          <StatsCard
            title="Today's Revenue"
            value={`$${stats.totalRevenue.toLocaleString()}`}
            icon={DollarSign}
            trend={{ value: 8, isPositive: true }}
            variant="gold"
          />
          <StatsCard
            title="Pending Orders"
            value={stats.pendingOrders}
            icon={UtensilsCrossed}
            variant="warning"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Link to="/bookings">
            <Card className="cursor-pointer transition-all duration-300 hover:shadow-elegant hover:border-secondary/50 group">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/20">
                  <Users className="h-6 w-6 text-secondary-foreground" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">New Check-In</h3>
                  <p className="text-sm text-muted-foreground">Register new guest</p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </CardContent>
            </Card>
          </Link>
          <Link to="/restaurant">
            <Card className="cursor-pointer transition-all duration-300 hover:shadow-elegant hover:border-secondary/50 group">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <UtensilsCrossed className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Room Service</h3>
                  <p className="text-sm text-muted-foreground">Take food order</p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </CardContent>
            </Card>
          </Link>
          <Link to="/invoices">
            <Card className="cursor-pointer transition-all duration-300 hover:shadow-elegant hover:border-secondary/50 group">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/20">
                  <TrendingUp className="h-6 w-6 text-success" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Check-Out</h3>
                  <p className="text-sm text-muted-foreground">Generate invoice</p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Active Bookings */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-serif text-xl">Active Bookings</CardTitle>
              <Link to="/bookings">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentBookings.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No active bookings</p>
              ) : (
                recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-muted/50">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold text-sm">
                        {booking.guest.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{booking.guest.name}</p>
                        <p className="text-sm text-muted-foreground">Room {booking.room.number} • {booking.room.type}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-success/20 text-success border-0">
                      {booking.status}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Pending Orders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-serif text-xl">Pending Orders</CardTitle>
              <Link to="/orders">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingOrders.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No pending orders</p>
              ) : (
                pendingOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-muted/50">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/20">
                        <Clock className="h-5 w-5 text-warning" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">Room {order.roomNumber}</p>
                        <p className="text-sm text-muted-foreground">{order.items.length} items • ${order.totalAmount}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-warning text-warning">
                      {order.status}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Room Occupancy Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">Room Occupancy Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className="rounded-xl bg-success/10 p-4 text-center">
                <p className="text-3xl font-bold text-success">{stats.availableRooms}</p>
                <p className="text-sm font-medium text-muted-foreground">Available</p>
              </div>
              <div className="rounded-xl bg-primary/10 p-4 text-center">
                <p className="text-3xl font-bold text-primary">{stats.occupiedRooms}</p>
                <p className="text-sm font-medium text-muted-foreground">Occupied</p>
              </div>
              <div className="rounded-xl bg-secondary/10 p-4 text-center">
                <p className="text-3xl font-bold text-secondary-foreground">{stats.totalRooms - stats.availableRooms - stats.occupiedRooms - stats.maintenanceRooms}</p>
                <p className="text-sm font-medium text-muted-foreground">Reserved</p>
              </div>
              <div className="rounded-xl bg-warning/10 p-4 text-center">
                <p className="text-3xl font-bold text-warning">{stats.maintenanceRooms}</p>
                <p className="text-sm font-medium text-muted-foreground">Maintenance</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default Dashboard;
