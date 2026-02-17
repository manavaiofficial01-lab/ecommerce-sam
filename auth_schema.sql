-- Create users table for custom authentication
create table public.users (
  id uuid not null default gen_random_uuid (),
  email text not null,
  password_hash text not null,
  full_name text null,
  avatar_url text null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint users_pkey primary key (id),
  constraint users_email_key unique (email)
) TABLESPACE pg_default;

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to select their own data (for login/profile)
-- Note: Since we are doing a custom auth, we might need a more permissive policy for the login check 
-- or use a service role key if backend, but for frontend client:
-- We'll allow public read access for email lookup during login (be careful with this in production!)
CREATE POLICY "Allow public read access for login" ON public.users
FOR SELECT USING (true); -- Ideally, restriction should be tighter, e.g., only return if password matches (not possible in policy directly)

-- Create policy to allow public to insert (Sign Up)
CREATE POLICY "Allow public insert for sign up" ON public.users
FOR INSERT WITH CHECK (true);

-- Create policy to allow users to update their own data
CREATE POLICY "Allow individual update for own data" ON public.users
FOR UPDATE USING (auth.uid() = id);

-- Create orders table
create table public.orders (
  id uuid not null default gen_random_uuid (),
  items jsonb not null,
  total_amount numeric not null,
  shipping_address text not null,
  pincode text not null,
  phone_number text not null,
  username text not null,
  status text not null default 'pending'::text,
  created_at timestamp with time zone null default now(),
  constraint orders_pkey primary key (id)
) TABLESPACE pg_default;

-- Enable RLS for orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert orders (Checkout)
CREATE POLICY "Allow public insert for checkout" ON public.orders
FOR INSERT WITH CHECK (true);

-- Allow users to see their own orders (we can refine this later with user_id)
CREATE POLICY "Allow users to view all orders for now" ON public.orders
FOR SELECT USING (true);

