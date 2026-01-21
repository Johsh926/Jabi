import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useCart } from './useCart';

export interface Order {
  id: string;
  status: string;
  total_amount: number;
  delivery_address: string | null;
  payment_method: string;
  created_at: string;
  order_items: {
    id: string;
    product_name: string;
    quantity: number;
    unit_price: number;
  }[];
}

export function useOrders() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { clearCart, cartItems, cartTotal } = useCart();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          status,
          total_amount,
          delivery_address,
          payment_method,
          created_at,
          order_items (
            id,
            product_name,
            quantity,
            unit_price
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Order[];
    },
    enabled: !!user,
  });

  const createOrder = useMutation({
    mutationFn: async ({ deliveryAddress, paymentMethod }: { deliveryAddress: string; paymentMethod: string }) => {
      if (!user) throw new Error('Must be logged in');
      if (cartItems.length === 0) throw new Error('Cart is empty');

      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total_amount: cartTotal,
          delivery_address: deliveryAddress,
          payment_method: paymentMethod,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order items
      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.products.name,
        quantity: item.quantity,
        unit_price: Number(item.products.price),
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      return order;
    },
    onSuccess: () => {
      clearCart.mutate();
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Order placed successfully!');
    },
    onError: () => {
      toast.error('Failed to place order');
    },
  });

  return {
    orders,
    isLoading,
    createOrder,
  };
}
