import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Layout } from '@/components/layout/Layout';
import { CategorySection } from '@/components/menu/CategorySection';
import { Skeleton } from '@/components/ui/skeleton';

export default function Menu() {
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['menu'],
    queryFn: async () => {
      const { data: cats } = await supabase.from('categories').select('*').order('display_order');
      const { data: prods } = await supabase.from('products').select('*').eq('is_available', true);
      
      return (cats || []).map((cat) => ({
        ...cat,
        products: (prods || []).filter((p) => p.category_id === cat.id),
      }));
    },
  });

  return (
    <Layout>
      <div className="container py-8">
        <h1 className="font-display text-4xl font-bold mb-8">Our Menu</h1>
        
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="aspect-square rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {categories.filter((c) => c.products.length > 0).map((category) => (
              <CategorySection key={category.id} category={category} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
