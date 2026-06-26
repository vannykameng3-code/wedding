-- Create admins table
CREATE TABLE admins (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
);

-- Insert default admin
INSERT INTO admins (username, password) VALUES ('admin123', 'password123');

-- Create weddings table
CREATE TABLE weddings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    host_username TEXT UNIQUE NOT NULL,
    host_password TEXT NOT NULL,
    khqr_img_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create guests table
CREATE TABLE guests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    companions INT DEFAULT 0,
    relation_type TEXT,
    amount NUMERIC DEFAULT 0,
    note TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;

-- Public read/write policies for prototype
CREATE POLICY "Public Read/Write Admins" ON admins FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Read/Write Weddings" ON weddings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Read/Write Guests" ON guests FOR ALL USING (true) WITH CHECK (true);
