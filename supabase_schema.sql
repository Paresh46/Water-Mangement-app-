-- 🚀 SUPABASE DATABASE SCHEMA: DRIVER MODULE
-- Designed for high security and relational integrity.

-- 1. Create Drivers Profiles Table
-- This table mirrors authentication users and adds application-specific role data.
CREATE TABLE IF NOT EXISTS public.drivers (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'driver' CHECK (role IN ('driver', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Create Driver Entries Table
-- Stores daily water distribution and cash collection data.
CREATE TABLE IF NOT EXISTS public.driver_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    city TEXT NOT NULL,
    customer TEXT NOT NULL,
    driver_id UUID NOT NULL REFERENCES public.drivers(id) ON DELETE CASCADE,
    vehicle TEXT NOT NULL,
    water_consumption NUMERIC(10, 2) NOT NULL DEFAULT 0,
    cash NUMERIC(10, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_entries ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for 'drivers' table
-- Everyone authenticated can see driver profiles (needed for lookups)
CREATE POLICY "Public driver profiles are viewable by everyone"
ON public.drivers FOR SELECT
TO authenticated
USING (true);

-- Drivers can only update their own profile
CREATE POLICY "Users can update own driver profile"
ON public.drivers FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- 5. RLS Policies for 'driver_entries' table
-- Drivers can only view their own entries
CREATE POLICY "Drivers can view their own entries"
ON public.driver_entries FOR SELECT
TO authenticated
USING (
  auth.uid() = driver_id OR 
  EXISTS (SELECT 1 FROM public.drivers WHERE id = auth.uid() AND role = 'admin')
);

-- Drivers can only insert their own entries
CREATE POLICY "Drivers can insert their own entries"
ON public.driver_entries FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = driver_id);

-- Admin has full control over all entries
CREATE POLICY "Admins have full control"
ON public.driver_entries FOR ALL
TO authenticated
USING (EXISTS (SELECT 1 FROM public.drivers WHERE id = auth.uid() AND role = 'admin'));

-- 6. Indices for Performance
CREATE INDEX IF NOT EXISTS idx_driver_entries_driver_id ON public.driver_entries(driver_id);
CREATE INDEX IF NOT EXISTS idx_driver_entries_date ON public.driver_entries(date);
