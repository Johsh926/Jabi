import { Heart, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/hooks/useCart';
import { useFavorites } from '@/hooks/useFavorites';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_featured: boolean;
}

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();

  const handleAddToCart = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    addToCart.mutate({ productId: product.id });
  };

  const handleToggleFavorite = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    toggleFavorite.mutate(product.id);
  };

  const favorite = isFavorite(product.id);

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-card">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={product.image_url || '/placeholder.svg'}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.is_featured && (
          <div className="absolute left-3 top-3 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            Best Seller
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "absolute right-3 top-3 h-9 w-9 rounded-full bg-card/80 backdrop-blur-sm transition-all",
            favorite && "text-primary"
          )}
          onClick={handleToggleFavorite}
        >
          <Heart className={cn("h-5 w-5", favorite && "fill-current")} />
        </Button>
      </div>
      <CardContent className="p-4">
        <h3 className="font-display text-lg font-semibold">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {product.description}
        </p>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-display text-xl font-bold text-primary">
            ₱{Number(product.price).toFixed(2)}
          </span>
          <Button
            size="sm"
            className="gap-1"
            onClick={handleAddToCart}
            disabled={addToCart.isPending}
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
