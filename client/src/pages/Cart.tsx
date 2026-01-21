import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Layout } from '@/components/layout/Layout';
import { useCart } from '@/hooks/useCart';
import { useOrders } from '@/hooks/useOrders';

export default function Cart() {
  const { cartItems, cartTotal, updateQuantity, removeFromCart } = useCart();
  const { createOrder } = useOrders();
  const [address, setAddress] = useState('');
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (!address.trim()) return;
    await createOrder.mutateAsync({ deliveryAddress: address, paymentMethod: 'cash' });
    navigate('/dashboard?tab=history');
  };

  if (cartItems.length === 0) {
    return (
      <Layout>
        <div className="container flex flex-col items-center justify-center py-20">
          <ShoppingBag className="h-16 w-16 text-muted-foreground" />
          <h2 className="mt-4 font-display text-2xl font-bold">Your cart is empty</h2>
          <Button className="mt-4" onClick={() => navigate('/menu')}>Browse Menu</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8">
        <h1 className="font-display text-3xl font-bold mb-8">Your Cart</h1>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-lg border bg-card p-4">
                <img src={item.products.image_url || '/placeholder.svg'} alt={item.products.name} className="h-20 w-20 rounded-md object-cover" />
                <div className="flex-1">
                  <h3 className="font-semibold">{item.products.name}</h3>
                  <p className="text-primary font-bold">₱{Number(item.products.price).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity.mutate({ itemId: item.id, quantity: item.quantity - 1 })}>
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity.mutate({ itemId: item.id, quantity: item.quantity + 1 })}>
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeFromCart.mutate(item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-lg border bg-card p-6 h-fit">
            <h3 className="font-display text-xl font-bold">Order Summary</h3>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between"><span>Subtotal</span><span>₱{cartTotal.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span className="text-primary">₱{cartTotal.toFixed(2)}</span></div>
            </div>
            <Input className="mt-4" placeholder="Delivery Address" value={address} onChange={(e) => setAddress(e.target.value)} />
            <Button className="w-full mt-4" onClick={handleCheckout} disabled={createOrder.isPending || !address.trim()}>
              {createOrder.isPending ? 'Placing Order...' : 'Place Order'}
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
