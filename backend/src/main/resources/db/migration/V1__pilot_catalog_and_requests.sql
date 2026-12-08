CREATE TABLE companies (
    id UUID PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    description VARCHAR(3000) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(2) NOT NULL,
    category VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL,
    demo BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT ck_company_category CHECK (category IN ('food', 'ingredients', 'crafts', 'beauty'))
);
CREATE TABLE products (
    id UUID PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES companies(id),
    name VARCHAR(160) NOT NULL,
    description VARCHAR(3000) NOT NULL,
    category VARCHAR(30) NOT NULL,
    image VARCHAR(1000) NOT NULL,
    unit VARCHAR(10) NOT NULL,
    minimum_order NUMERIC(15,3) NOT NULL CHECK (minimum_order > 0),
    status VARCHAR(30) NOT NULL,
    CONSTRAINT ck_product_category CHECK (category IN ('food', 'ingredients', 'crafts', 'beauty'))
);
CREATE INDEX idx_product_company ON products(company_id);
CREATE INDEX idx_product_status_category ON products(status, category);
CREATE TABLE registrations (
    id UUID PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    description VARCHAR(3000) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(2) NOT NULL,
    category VARCHAR(30) NOT NULL,
    contact_email VARCHAR(200) NOT NULL,
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE TABLE rfqs (
    id UUID PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    description VARCHAR(3000) NOT NULL,
    category VARCHAR(30) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    quantity NUMERIC(15,3) NOT NULL CHECK (quantity > 0),
    unit VARCHAR(10) NOT NULL,
    deadline DATE NOT NULL,
    company_name VARCHAR(160) NOT NULL,
    contact_email VARCHAR(200) NOT NULL,
    supplier_id UUID REFERENCES companies(id),
    product_id UUID REFERENCES products(id),
    status VARCHAR(30) NOT NULL,
    demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT ck_rfq_category CHECK (category IN ('food', 'ingredients', 'crafts', 'beauty'))
);
CREATE INDEX idx_rfq_public ON rfqs(status, demo);
