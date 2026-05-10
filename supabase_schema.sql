-- =====================================================
-- WATER MANAGEMENT APP: FULL SCHEMA
-- =====================================================

-- 1. Drivers Profiles Table
CREATE TABLE IF NOT EXISTS public.drivers (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'driver' CHECK (role IN ('driver', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Driver Entries Table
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

-- =====================================================
-- MODULE: LOCAL INVESTORS
-- =====================================================

-- 3. Local Investors Table
-- Created by admin, each has auto-generated login credentials
CREATE TABLE IF NOT EXISTS public.local_investors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,  -- which admin created this
    full_name TEXT NOT NULL,
    email TEXT UNIQUE,
    mobile TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT,
    aadhaar_number TEXT,
    login_id TEXT UNIQUE NOT NULL,       -- e.g. LI_AHMD_1042
    password_plain TEXT NOT NULL,        -- plain text stored for admin to share (app-level auth)
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Pending')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Local Investor Drivers (junction: which drivers serve which local investor)
CREATE TABLE IF NOT EXISTS public.local_investor_drivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    local_investor_id UUID NOT NULL REFERENCES public.local_investors(id) ON DELETE CASCADE,
    driver_name TEXT NOT NULL,
    driver_mobile TEXT,
    area TEXT NOT NULL,                  -- delivery area / locality
    liters_per_day NUMERIC(10, 2) NOT NULL DEFAULT 0,
    vehicle_number TEXT,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.local_investors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.local_investor_drivers ENABLE ROW LEVEL SECURITY;

-- Drivers RLS
DROP POLICY IF EXISTS "Public driver profiles are viewable by everyone" ON public.drivers;
CREATE POLICY "Public driver profiles are viewable by everyone"
ON public.drivers FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can update own driver profile" ON public.drivers;
CREATE POLICY "Users can update own driver profile"
ON public.drivers FOR UPDATE TO authenticated USING (auth.uid()::text = id::text);

-- Driver Entries RLS
DROP POLICY IF EXISTS "Drivers can view their own entries" ON public.driver_entries;
CREATE POLICY "Drivers can view their own entries"
ON public.driver_entries FOR SELECT TO authenticated
USING (
  auth.uid()::text = driver_id::text OR
  EXISTS (SELECT 1 FROM public.drivers WHERE id::text = auth.uid()::text AND role = 'admin')
);

DROP POLICY IF EXISTS "Drivers can insert their own entries" ON public.driver_entries;
CREATE POLICY "Drivers can insert their own entries"
ON public.driver_entries FOR INSERT TO authenticated
WITH CHECK (auth.uid()::text = driver_id::text);

DROP POLICY IF EXISTS "Admins have full control over entries" ON public.driver_entries;
CREATE POLICY "Admins have full control over entries"
ON public.driver_entries FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.drivers WHERE id::text = auth.uid()::text AND role = 'admin'));

-- Local Investors RLS: Admins manage all
DROP POLICY IF EXISTS "Admins can manage local investors" ON public.local_investors;
CREATE POLICY "Admins can manage local investors"
ON public.local_investors FOR ALL TO public
USING (true) WITH CHECK (true);

-- Local Investor Drivers RLS: open to public (demo users)
DROP POLICY IF EXISTS "Authenticated users can manage local investor drivers" ON public.local_investor_drivers;
CREATE POLICY "Authenticated users can manage local investor drivers"
ON public.local_investor_drivers FOR ALL TO public
USING (true) WITH CHECK (true);

-- =====================================================
-- MODULE: LOCAL INVESTOR ENTITIES (Driver Managers, Vehicles, Customers)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.driver_managers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    local_investor_id UUID REFERENCES public.local_investors(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    mobile TEXT,
    login_id TEXT UNIQUE NOT NULL,
    password_plain TEXT NOT NULL,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.driver_managers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access to driver_managers" ON public.driver_managers;
CREATE POLICY "Public access to driver_managers" ON public.driver_managers FOR ALL TO public USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    local_investor_id UUID REFERENCES public.local_investors(id) ON DELETE CASCADE,
    registration_number TEXT UNIQUE NOT NULL,
    capacity_liters NUMERIC NOT NULL,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Maintenance', 'Inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access to vehicles" ON public.vehicles;
CREATE POLICY "Public access to vehicles" ON public.vehicles FOR ALL TO public USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.customer_cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    local_investor_id UUID REFERENCES public.local_investors(id) ON DELETE CASCADE,
    customer_name TEXT NOT NULL,
    mobile TEXT,
    address TEXT,
    rfid_card_number TEXT UNIQUE,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.customer_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access to customer_cards" ON public.customer_cards;
CREATE POLICY "Public access to customer_cards" ON public.customer_cards FOR ALL TO public USING (true) WITH CHECK (true);

-- =====================================================
-- MODULE: CUSTOMER ORDERS (APPROVAL WORKFLOW)
-- =====================================================

DROP TABLE IF EXISTS public.customer_orders CASCADE;
CREATE TABLE public.customer_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    local_investor_id UUID REFERENCES public.local_investors(id) ON DELETE CASCADE,
    driver_manager_id UUID REFERENCES public.driver_managers(id) ON DELETE SET NULL,
    driver_id UUID REFERENCES public.local_investor_drivers(id) ON DELETE SET NULL,
    customer_id UUID REFERENCES public.customer_cards(id) ON DELETE SET NULL,
    driver_name TEXT,
    customer_name TEXT NOT NULL,
    liters NUMERIC(10, 2) NOT NULL DEFAULT 0,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Delivered', 'Rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.customer_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public access to customer orders" ON public.customer_orders;
CREATE POLICY "Public access to customer orders"
ON public.customer_orders FOR ALL TO public
USING (true) WITH CHECK (true);

-- =====================================================
-- INDICES
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_driver_entries_driver_id ON public.driver_entries(driver_id);
CREATE INDEX IF NOT EXISTS idx_driver_entries_date ON public.driver_entries(date);
CREATE INDEX IF NOT EXISTS idx_local_investors_admin ON public.local_investors(admin_id);
CREATE INDEX IF NOT EXISTS idx_local_investors_login ON public.local_investors(login_id);
CREATE INDEX IF NOT EXISTS idx_li_drivers_investor ON public.local_investor_drivers(local_investor_id);
CREATE INDEX IF NOT EXISTS idx_customer_orders_investor ON public.customer_orders(local_investor_id);
CREATE INDEX IF NOT EXISTS idx_customer_orders_driver ON public.customer_orders(driver_id);
