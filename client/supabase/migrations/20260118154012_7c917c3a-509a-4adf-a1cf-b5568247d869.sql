-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  phone TEXT,
  address TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create categories table for menu categories
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create products table for menu items
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  image_url TEXT,
  is_available BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create cart table for shopping cart
CREATE TABLE public.cart_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Create orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  total_amount DECIMAL(10,2) NOT NULL,
  delivery_address TEXT,
  delivery_notes TEXT,
  payment_method TEXT DEFAULT 'cash',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create order items table
CREATE TABLE public.order_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create favorites table
CREATE TABLE public.favorites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Create store locations table
CREATE TABLE public.store_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  phone TEXT,
  hours TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_locations ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Categories policies (public read)
CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT USING (true);

-- Products policies (public read)
CREATE POLICY "Anyone can view products" ON public.products FOR SELECT USING (true);

-- Cart policies
CREATE POLICY "Users can view their own cart" ON public.cart_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can add to their own cart" ON public.cart_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own cart" ON public.cart_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete from their own cart" ON public.cart_items FOR DELETE USING (auth.uid() = user_id);

-- Orders policies
CREATE POLICY "Users can view their own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own orders" ON public.orders FOR UPDATE USING (auth.uid() = user_id);

-- Order items policies
CREATE POLICY "Users can view their own order items" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Users can insert their own order items" ON public.order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);

-- Favorites policies
CREATE POLICY "Users can view their own favorites" ON public.favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can add to their own favorites" ON public.favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete from their own favorites" ON public.favorites FOR DELETE USING (auth.uid() = user_id);

-- Store locations policies (public read)
CREATE POLICY "Anyone can view store locations" ON public.store_locations FOR SELECT USING (true);

-- Create function for updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample categories
INSERT INTO public.categories (name, description, image_url, display_order) VALUES
('Chicken Joy', 'Our famous crispy fried chicken', 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=400', 1),
('Jolly Spaghetti', 'Sweet-style Filipino spaghetti', 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400', 2),
('Burgers', 'Delicious Yumburger and more', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', 3),
('Palabok', 'Filipino rice noodles with savory sauce', 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400', 4),
('Desserts', 'Sweet treats and Peach Mango Pie', 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400', 5),
('Drinks', 'Refreshing beverages', 'https://images.unsplash.com/photo-1437418747212-8d9709afab22?w=400', 6);

-- Insert sample products
INSERT INTO public.products (category_id, name, description, price, image_url, is_featured) VALUES
((SELECT id FROM public.categories WHERE name = 'Chicken Joy'), '1-pc Chickenjoy', 'Crispylicious, juicylicious Chickenjoy', 89.00, 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=400', true),
((SELECT id FROM public.categories WHERE name = 'Chicken Joy'), '2-pc Chickenjoy', 'Double the crispylicious goodness', 169.00, 'https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=400', true),
((SELECT id FROM public.categories WHERE name = 'Chicken Joy'), '6-pc Chickenjoy Bucket', 'Family size bucket of joy', 489.00, 'https://images.unsplash.com/photo-1608039829572-a6078f4be42b?w=400', false),
((SELECT id FROM public.categories WHERE name = 'Jolly Spaghetti'), 'Jolly Spaghetti', 'Sweet-style spaghetti with chunky ham and hotdog', 55.00, 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400', true),
((SELECT id FROM public.categories WHERE name = 'Jolly Spaghetti'), 'Jolly Spaghetti Family Pan', 'Good for 3-4 persons', 199.00, 'https://images.unsplash.com/photo-1626844131282-e47c85c1f3e0?w=400', false),
((SELECT id FROM public.categories WHERE name = 'Burgers'), 'Yumburger', 'Classic Jollibee burger', 42.00, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', true),
((SELECT id FROM public.categories WHERE name = 'Burgers'), 'Champ', 'Quarter-pound beef patty burger', 110.00, 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400', false),
((SELECT id FROM public.categories WHERE name = 'Burgers'), 'Cheesy Yumburger', 'Yumburger with melted cheese', 52.00, 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400', false),
((SELECT id FROM public.categories WHERE name = 'Palabok'), 'Palabok Fiesta', 'Rice noodles in savory shrimp sauce', 75.00, 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400', true),
((SELECT id FROM public.categories WHERE name = 'Palabok'), 'Palabok Family Pan', 'Good for 3-4 persons', 259.00, 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400', false),
((SELECT id FROM public.categories WHERE name = 'Desserts'), 'Peach Mango Pie', 'Crispy pie with peach mango filling', 39.00, 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400', true),
((SELECT id FROM public.categories WHERE name = 'Desserts'), 'Sundae Twirl', 'Creamy soft serve ice cream', 29.00, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400', false),
((SELECT id FROM public.categories WHERE name = 'Drinks'), 'Coke Float', 'Cola with soft serve ice cream', 49.00, 'https://images.unsplash.com/photo-1581098365948-6a5a912b7a49?w=400', false),
((SELECT id FROM public.categories WHERE name = 'Drinks'), 'Pineapple Juice', 'Refreshing pineapple juice', 39.00, 'https://images.unsplash.com/photo-1437418747212-8d9709afab22?w=400', false);

-- Insert sample store locations
INSERT INTO public.store_locations (name, address, city, phone, hours) VALUES
('Jollibee SM Manila', 'SM City Manila, Arroceros St.', 'Manila', '(02) 8634-1111', '10:00 AM - 9:00 PM'),
('Jollibee Makati Central', 'Ayala Center, Makati Ave.', 'Makati City', '(02) 8845-2222', '7:00 AM - 10:00 PM'),
('Jollibee BGC Central', '5th Avenue, Bonifacio Global City', 'Taguig City', '(02) 8856-3333', '6:00 AM - 11:00 PM'),
('Jollibee Quezon City North', 'North EDSA, Quezon City', 'Quezon City', '(02) 8929-4444', '24 Hours'),
('Jollibee Cebu Downtown', 'Osmena Blvd, Cebu City', 'Cebu City', '(032) 255-5555', '7:00 AM - 10:00 PM');