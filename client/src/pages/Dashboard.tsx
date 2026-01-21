import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Heart, History, Settings, User } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Layout } from '@/components/layout/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites } from '@/hooks/useFavorites';
import { useOrders } from '@/hooks/useOrders';
import { ProductCard } from '@/components/menu/ProductCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { favorites } = useFavorites();
  const { orders } = useOrders();
  const [tab, setTab] = useState(searchParams.get('tab') || 'favorites');
  const [profile, setProfile] = useState({ full_name: '', phone: '', address: '' });

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      supabase.from('profiles').select('*').eq('user_id', user.id).single().then(({ data }) => {
        if (data) setProfile({ full_name: data.full_name || '', phone: data.phone || '', address: data.address || '' });
      });
    }
  }, [user]);

  const saveProfile = async () => {
    const { error } = await supabase.from('profiles').update(profile).eq('user_id', user?.id);
    if (error) toast.error('Failed to save'); else toast.success('Profile updated!');
  };

  if (loading || !user) return null;

  return (
    <Layout>
      <div className="container py-8">
        <h1 className="font-display text-3xl font-bold mb-8">My Account</h1>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="favorites" className="gap-2"><Heart className="h-4 w-4" />Favorites</TabsTrigger>
            <TabsTrigger value="history" className="gap-2"><History className="h-4 w-4" />History</TabsTrigger>
            <TabsTrigger value="settings" className="gap-2"><Settings className="h-4 w-4" />Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="favorites">
            {favorites.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No favorites yet. Browse the menu to add some!</p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {favorites.map((fav) => (
                  <ProductCard key={fav.id} product={{ ...fav.products, is_featured: false }} />
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="history">
            {orders.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No orders yet.</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="rounded-lg border bg-card p-4">
                    <div className="flex justify-between mb-2">
                      <span className="font-semibold">Order #{order.id.slice(0, 8)}</span>
                      <span className="text-sm text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">{order.order_items.map((i) => `${i.quantity}x ${i.product_name}`).join(', ')}</div>
                    <div className="mt-2 flex justify-between items-center">
                      <span className="text-primary font-bold">₱{Number(order.total_amount).toFixed(2)}</span>
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium capitalize">{order.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="settings">
            <div className="max-w-md space-y-4">
              <div>
                <label className="text-sm font-medium">Full Name</label>
                <Input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium">Phone</label>
                <Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium">Default Address</label>
                <Input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
              </div>
              <Button onClick={saveProfile}>Save Changes</Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
