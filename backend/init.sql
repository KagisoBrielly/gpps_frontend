-- init.sql
-- Raw SQL schema migration from Prisma (Refactored to PostgreSQL conventions)
-- This file initializes the GPPS Bookstore Database from scratch.

-- ==========================================
-- SCHEMAS
-- ==========================================
-- Schemas act as namespaces to keep the database modular and organized.
CREATE SCHEMA IF NOT EXISTS auth;       -- Identity, sessions, addresses, and access control
CREATE SCHEMA IF NOT EXISTS inventory;  -- Products, product families, stock ledgers
CREATE SCHEMA IF NOT EXISTS sales;      -- Orders, subscriptions, invoices
CREATE SCHEMA IF NOT EXISTS logs;       -- Audit trails

-- ==========================================
-- UTILITY FUNCTIONS & TRIGGERS
-- ==========================================

-- Standard function to auto-update the 'updated_at' timestamp whenever a row is modified.
-- This keeps our audit trails accurate without requiring the Node.js backend to send timestamps.
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- LOOKUP TABLES (Domain Dictionaries)
-- ==========================================

CREATE TABLE auth.roles (
    code TEXT PRIMARY KEY,
    description TEXT
);
INSERT INTO auth.roles (code, description) VALUES
    ('CUSTOMER', 'Standard customer account'),
    ('ADMIN', 'System administrator'),
    ('LIBRARIAN', 'Library manager'),
    ('MINISTRY_PUBLISHER', 'Publisher from the ministry'),
    ('AUDITOR', 'System auditor');

CREATE TABLE auth.user_types (
    code TEXT PRIMARY KEY,
    description TEXT
);
INSERT INTO auth.user_types (code, description) VALUES
    ('CITIZEN', 'National Citizen'),
    ('NON_CITIZEN', 'Non-Citizen');

CREATE TABLE inventory.product_types (
    code TEXT PRIMARY KEY,
    description TEXT
);
INSERT INTO inventory.product_types (code, description) VALUES
    ('DIGITAL', 'Digital Product'),
    ('PHYSICAL', 'Physical Product'),
    ('SUBSCRIPTION', 'Subscription Based Product'),
    ('GEOSPATIAL_DATA', 'Geospatial Data Product');

CREATE TABLE inventory.product_formats (
    code TEXT PRIMARY KEY,
    description TEXT
);
INSERT INTO inventory.product_formats (code, description) VALUES
    ('PDF', 'PDF Document'),
    ('EBOOK', 'Electronic Book'),
    ('SHAPEFILE', 'GIS Shapefile'),
    ('TIFF', 'TIFF Image'),
    ('HARDCOPY', 'Physical Hardcopy'),
    ('PHOTOGRAPH', 'Photograph');

CREATE TABLE sales.order_statuses (
    code TEXT PRIMARY KEY,
    description TEXT
);
INSERT INTO sales.order_statuses (code, description) VALUES
    ('PENDING', 'Order is pending payment'),
    ('PAID', 'Order has been paid'),
    ('CANCELLED', 'Order is cancelled'),
    ('PROCESSING', 'Order is being processed'),
    ('COMPLETED', 'Order is completed');

CREATE TABLE sales.subscription_statuses (
    code TEXT PRIMARY KEY,
    description TEXT
);
INSERT INTO sales.subscription_statuses (code, description) VALUES
    ('ACTIVE', 'Subscription is currently active'),
    ('EXPIRED', 'Subscription has expired'),
    ('PENDING_RENEWAL', 'Subscription is pending renewal payment');


-- ==========================================
-- USER AND IDENTITY MANAGEMENT (auth)
-- ==========================================

-- The central users table managed natively by Better Auth (requires camelCase).
CREATE TABLE auth."user" (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    "emailVerified" BOOLEAN DEFAULT false NOT NULL,
    image TEXT,
    "idNumber" TEXT UNIQUE,
    "idExpiry" TEXT,
    "userType" TEXT DEFAULT 'CITIZEN' NOT NULL,
    "idType" TEXT DEFAULT 'NATIONAL_ID' NOT NULL,
    "countryOfOrigin" TEXT,
    role TEXT DEFAULT 'CUSTOMER' NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "user_userType_fkey" FOREIGN KEY ("userType") REFERENCES auth.user_types(code),
    CONSTRAINT "user_role_fkey" FOREIGN KEY (role) REFERENCES auth.roles(code)
);

-- Physical delivery addresses for users (B2B and B2C). 
-- A user can have multiple addresses (e.g., branches for institutions).
CREATE TABLE auth.address (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    recipient_name TEXT NOT NULL,
    street_address TEXT NOT NULL,
    city TEXT NOT NULL,
    district TEXT NOT NULL,
    postal_code TEXT,
    is_default BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP(3) NOT NULL,
    CONSTRAINT address_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth."user"(id) ON DELETE CASCADE
);
CREATE TRIGGER set_timestamp_address BEFORE UPDATE ON auth.address FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- Tracks active login sessions for users. Managed by Better Auth.
CREATE TABLE auth.session (
    id TEXT PRIMARY KEY,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    token TEXT UNIQUE NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT session_userId_fkey FOREIGN KEY ("userId") REFERENCES auth."user"(id) ON DELETE CASCADE
);

-- Links OAuth provider accounts (Google, Facebook, etc). Managed by Better Auth.
CREATE TABLE auth.account (
    id TEXT PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    scope TEXT,
    password TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT account_userId_fkey FOREIGN KEY ("userId") REFERENCES auth."user"(id) ON DELETE CASCADE
);

-- Used for magic links, password resets. Managed by Better Auth.
CREATE TABLE auth.verification (
    id TEXT PRIMARY KEY,
    identifier TEXT NOT NULL,
    value TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3)
);

-- ==========================================
-- INVENTORY MANAGEMENT (inventory)
-- ==========================================

CREATE TABLE inventory.department (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    code TEXT UNIQUE NOT NULL
);

CREATE TABLE inventory.category (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL
);

-- Represents a series of publications (e.g., "The Botswana Gazette").
CREATE TABLE inventory.product_family (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    is_subscription_available BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);
CREATE TRIGGER set_timestamp_product_family BEFORE UPDATE ON inventory.product_family FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- Represents an individual, sellable item or edition.
CREATE TABLE inventory.product (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    isbn TEXT UNIQUE,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    product_type TEXT NOT NULL,
    format TEXT NOT NULL,
    file_key TEXT,
    metadata JSONB,
    department_id UUID NOT NULL,
    category_id UUID NOT NULL,
    family_id UUID,
    sku TEXT UNIQUE,
    government_ref_number TEXT,
    edition_or_version TEXT,
    citizen_price DECIMAL(10, 2),
    publication_date TIMESTAMP(3),
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT product_department_id_fkey FOREIGN KEY (department_id) REFERENCES inventory.department(id),
    CONSTRAINT product_category_id_fkey FOREIGN KEY (category_id) REFERENCES inventory.category(id),
    CONSTRAINT product_product_type_fkey FOREIGN KEY (product_type) REFERENCES inventory.product_types(code),
    CONSTRAINT product_format_fkey FOREIGN KEY (format) REFERENCES inventory.product_formats(code),
    CONSTRAINT product_family_id_fkey FOREIGN KEY (family_id) REFERENCES inventory.product_family(id)
);
CREATE TRIGGER set_timestamp_product BEFORE UPDATE ON inventory.product FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- Immutable Ledger of all physical stock movements.
CREATE TABLE inventory.inventory_transaction (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL,
    quantity_change INTEGER NOT NULL,
    transaction_type TEXT NOT NULL,
    reference_id TEXT,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT inventory_tx_product_id_fkey FOREIGN KEY (product_id) REFERENCES inventory.product(id)
);

-- Fast, cached snapshot of current stock levels. 
CREATE TABLE inventory.inventory_level (
    product_id UUID PRIMARY KEY,
    available_stock INTEGER DEFAULT 0 NOT NULL,
    reserved_stock INTEGER DEFAULT 0 NOT NULL,
    updated_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT inventory_level_product_id_fkey FOREIGN KEY (product_id) REFERENCES inventory.product(id) ON DELETE CASCADE
);
CREATE TRIGGER set_timestamp_inventory_level BEFORE UPDATE ON inventory.inventory_level FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- ==========================================
-- SALES MANAGEMENT (sales)
-- ==========================================

-- A user's shopping cart
CREATE TABLE sales.cart (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT cart_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth."user"(id) ON DELETE CASCADE
);
CREATE TRIGGER set_timestamp_cart BEFORE UPDATE ON sales.cart FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- The individual items in a user's cart
CREATE TABLE sales.cart_item (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID NOT NULL,
    product_id UUID NOT NULL,
    quantity INTEGER DEFAULT 1 NOT NULL,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT cart_item_cart_id_fkey FOREIGN KEY (cart_id) REFERENCES sales.cart(id) ON DELETE CASCADE,
    CONSTRAINT cart_item_product_id_fkey FOREIGN KEY (product_id) REFERENCES inventory.product(id) ON DELETE CASCADE,
    UNIQUE(cart_id, product_id)
);
CREATE TRIGGER set_timestamp_cart_item BEFORE UPDATE ON sales.cart_item FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- A customer's checkout cart turned into an order.
CREATE TABLE sales.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status TEXT DEFAULT 'PENDING' NOT NULL,
    payment_ref TEXT UNIQUE,
    shipping_address_id UUID,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT order_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth."user"(id),
    CONSTRAINT order_shipping_address_id_fkey FOREIGN KEY (shipping_address_id) REFERENCES auth.address(id),
    CONSTRAINT order_status_fkey FOREIGN KEY (status) REFERENCES sales.order_statuses(code)
);
CREATE TRIGGER set_timestamp_orders BEFORE UPDATE ON sales.orders FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- The individual items purchased inside an order.
CREATE TABLE sales.order_item (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL,
    product_id UUID NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity INTEGER DEFAULT 1 NOT NULL,
    CONSTRAINT order_item_order_id_fkey FOREIGN KEY (order_id) REFERENCES sales.orders(id),
    CONSTRAINT order_item_product_id_fkey FOREIGN KEY (product_id) REFERENCES inventory.product(id)
);

-- Tracks a user's subscription to a Product Family.
CREATE TABLE sales.subscription (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    family_id UUID NOT NULL,
    shipping_address_id UUID,
    plan_type TEXT NOT NULL,
    start_date TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    end_date TIMESTAMP(3) NOT NULL,
    status TEXT DEFAULT 'ACTIVE' NOT NULL,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT subscription_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth."user"(id),
    CONSTRAINT subscription_family_id_fkey FOREIGN KEY (family_id) REFERENCES inventory.product_family(id),
    CONSTRAINT subscription_shipping_address_id_fkey FOREIGN KEY (shipping_address_id) REFERENCES auth.address(id),
    CONSTRAINT subscription_status_fkey FOREIGN KEY (status) REFERENCES sales.subscription_statuses(code)
);
CREATE TRIGGER set_timestamp_subscription BEFORE UPDATE ON sales.subscription FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- Formal tax invoices generated after checkout.
CREATE TABLE sales.invoice (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL UNIQUE,
    invoice_number TEXT NOT NULL UNIQUE,
    sub_total DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    file_key TEXT NOT NULL,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT invoice_order_id_fkey FOREIGN KEY (order_id) REFERENCES sales.orders(id)
);

-- Deprecated/Alternative: Hard download tokens.
CREATE TABLE sales.download_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    product_id UUID NOT NULL,
    download_token TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMP(3) NOT NULL,
    download_count INTEGER DEFAULT 0 NOT NULL,
    max_downloads INTEGER DEFAULT 3 NOT NULL,
    CONSTRAINT download_access_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth."user"(id),
    CONSTRAINT download_access_product_id_fkey FOREIGN KEY (product_id) REFERENCES inventory.product(id)
);

-- ==========================================
-- AUDIT & ACTIVITY LOGS (logs)
-- ==========================================

-- Standard audit trail for sensitive administrative actions.
CREATE TABLE logs.audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    resource_id TEXT,
    details TEXT,
    ip_address TEXT,
    timestamp TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT audit_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth."user"(id)
);
