import { Link } from 'react-router-dom';
import { ArrowRight, Star, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/layout/Layout';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ProductCard } from '@/components/menu/ProductCard';

export default function Index() {
  const { data: featuredProducts = [] } = useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_featured', true)
        .limit(4);
      return data || [];
    },
  });

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero py-20 md:py-32">
        <div className="container relative z-10">
          <div className="max-w-2xl text-center mx-auto">
            <h1 className="font-display text-4xl font-bold text-primary-foreground md:text-6xl animate-fade-in">
              Bida ang Sarap!
            </h1>
            <p className="mt-6 text-lg text-primary-foreground/90 md:text-xl">
              Experience the joy of our famous Chickenjoy, Jolly Spaghetti, and more! Order now and taste the happiness.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" variant="secondary" className="gap-2 font-semibold">
                <Link to="/menu">
                  Order Now <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10">
                <Link to="/locations">Find a Store</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-muted">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { icon: Star, title: 'Quality Food', desc: 'Made with the finest ingredients' },
              { icon: Clock, title: 'Fast Service', desc: 'Quick delivery to your door' },
              { icon: MapPin, title: '1000+ Stores', desc: 'Find us near you' },
            ].map((feature) => (
              <div key={feature.title} className="flex items-start gap-4 rounded-xl bg-card p-6 shadow-soft">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16">
          <div className="container">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="font-display text-3xl font-bold">Best Sellers</h2>
              <Button asChild variant="ghost">
                <Link to="/menu" className="gap-1">
                  View All <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
