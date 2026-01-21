import { useQuery } from '@tanstack/react-query';
import { MapPin, Phone, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';

export default function Locations() {
  const { data: locations = [] } = useQuery({
    queryKey: ['locations'],
    queryFn: async () => {
      const { data } = await supabase.from('store_locations').select('*');
      return data || [];
    },
  });

  return (
    <Layout>
      <div className="container py-8">
        <h1 className="font-display text-4xl font-bold mb-8">Store Locations</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => (
            <Card key={loc.id}>
              <CardContent className="p-6">
                <h3 className="font-display text-xl font-bold">{loc.name}</h3>
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <div className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" />{loc.address}, {loc.city}</div>
                  {loc.phone && <div className="flex gap-2"><Phone className="h-4 w-4 shrink-0" />{loc.phone}</div>}
                  {loc.hours && <div className="flex gap-2"><Clock className="h-4 w-4 shrink-0" />{loc.hours}</div>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
