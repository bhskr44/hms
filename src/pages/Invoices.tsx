import { useEffect, useState, useRef } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { bookingsApi, invoiceApi } from '@/services/api';
import { Booking, Invoice } from '@/types/hotel';
import { FileText, Download, Printer, Building2, Phone, Mail, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Invoices = () => {
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const data = await bookingsApi.getActive();
        setActiveBookings(data);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const generateInvoice = async () => {
    if (!selectedBookingId) {
      toast({
        title: 'Select a Booking',
        description: 'Please select a booking to generate invoice.',
        variant: 'destructive'
      });
      return;
    }

    setGenerating(true);
    try {
      const invoiceData = await invoiceApi.generate(selectedBookingId);
      setInvoice(invoiceData);
      toast({
        title: 'Invoice Generated',
        description: 'Invoice has been generated successfully.'
      });
    } catch (error) {
      console.error('Error generating invoice:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate invoice.',
        variant: 'destructive'
      });
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <MainLayout title="Invoices" subtitle="Generate guest invoices">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Invoices" subtitle="Generate and manage guest invoices">
      <div className="space-y-6 animate-fade-in">
        {/* Invoice Generator */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end">
              <div className="flex-1 space-y-2">
                <label className="text-sm font-medium">Select Booking</label>
                <Select value={selectedBookingId} onValueChange={setSelectedBookingId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a guest booking" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeBookings.map(booking => (
                      <SelectItem key={booking.id} value={booking.id}>
                        {booking.guest.name} - Room {booking.room.number} ({booking.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={generateInvoice}
                disabled={generating}
                className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
              >
                <FileText className="h-4 w-4 mr-2" />
                {generating ? 'Generating...' : 'Generate Invoice'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Invoice Display */}
        {invoice && (
          <div className="space-y-4">
            <div className="flex justify-end gap-2 print:hidden">
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>

            <Card ref={invoiceRef} className="overflow-hidden print:shadow-none">
              <CardContent className="p-8">
                {/* Header */}
                <div className="flex justify-between items-start mb-8 pb-6 border-b">
                  <div>
                    <h1 className="font-serif text-3xl font-bold text-primary">Grand Hotel</h1>
                    <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> 123 Luxury Avenue, Paradise City</p>
                      <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> +1 (555) 123-4567</p>
                      <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> reservations@grandhotel.com</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-secondary text-secondary-foreground text-lg px-4 py-2">INVOICE</Badge>
                    <p className="mt-4 text-sm text-muted-foreground">Invoice #: {invoice.id}</p>
                    <p className="text-sm text-muted-foreground">Date: {new Date(invoice.generatedAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Guest & Room Info */}
                <div className="grid md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-2">Bill To</h3>
                    <p className="font-semibold text-lg">{invoice.guest.name}</p>
                    <p className="text-sm text-muted-foreground">{invoice.guest.email}</p>
                    <p className="text-sm text-muted-foreground">{invoice.guest.phone}</p>
                    <p className="text-sm text-muted-foreground">{invoice.guest.address}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-2">Stay Details</h3>
                    <p className="font-semibold">Room {invoice.room.number} ({invoice.room.type})</p>
                    <p className="text-sm text-muted-foreground">Check-in: {new Date(invoice.checkInDate).toLocaleDateString()}</p>
                    <p className="text-sm text-muted-foreground">Check-out: {new Date(invoice.checkOutDate).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Room Charges */}
                <div className="mb-6">
                  <h3 className="font-semibold mb-3">Room Charges</h3>
                  <div className="rounded-lg border overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="text-left p-3 text-sm font-medium">Description</th>
                          <th className="text-right p-3 text-sm font-medium">Rate</th>
                          <th className="text-right p-3 text-sm font-medium">Nights</th>
                          <th className="text-right p-3 text-sm font-medium">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-t">
                          <td className="p-3">{invoice.room.type} Room #{invoice.room.number}</td>
                          <td className="p-3 text-right">₹{invoice.room.pricePerNight}/night</td>
                          <td className="p-3 text-right">
                            {Math.ceil((new Date(invoice.checkOutDate).getTime() - new Date(invoice.checkInDate).getTime()) / (1000 * 60 * 60 * 24))}
                          </td>
                          <td className="p-3 text-right font-medium">₹{invoice.roomCharges.toFixed(2)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Food Orders */}
                {invoice.foodOrders.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-semibold mb-3">Restaurant Charges</h3>
                    <div className="rounded-lg border overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="text-left p-3 text-sm font-medium">Order ID</th>
                            <th className="text-left p-3 text-sm font-medium">Items</th>
                            <th className="text-right p-3 text-sm font-medium">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoice.foodOrders.map((order) => (
                            <tr key={order.id} className="border-t">
                              <td className="p-3">{order.id}</td>
                              <td className="p-3">
                                {order.items.map(i => `${i.menuItem.name} x${i.quantity}`).join(', ')}
                              </td>
                              <td className="p-3 text-right font-medium">₹{order.totalAmount.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Totals */}
                <div className="flex justify-end">
                  <div className="w-72 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Room Charges</span>
                      <span>₹{invoice.roomCharges.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Food & Beverage</span>
                      <span>₹{invoice.foodCharges.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax (12%)</span>
                      <span>₹{invoice.taxAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t text-lg font-bold">
                      <span>Total Due</span>
                      <span className="text-secondary-foreground">₹{invoice.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-12 pt-6 border-t text-center text-sm text-muted-foreground">
                  <p>Thank you for staying with us!</p>
                  <p className="mt-1">We hope to see you again soon at Grand Hotel.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {!invoice && (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Select a booking and generate an invoice to view it here.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
};

export default Invoices;
