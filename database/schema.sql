-- ==============================================================================
-- AI-POWERED DISASTER RESPONSE & RESOURCE ALLOCATION SYSTEM
-- PostgreSQL + PostGIS Database Schema
-- Production Relational Schema with Constraints, Spatial Types and Audit Logs
-- ==============================================================================

-- Enable PostGIS Extension if available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 1. ROLES TABLE
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role_id);

-- 3. DISASTER INCIDENTS (Major events, e.g. Bengaluru Urban Floods 2026)
CREATE TABLE IF NOT EXISTS disaster_incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    disaster_type VARCHAR(50) NOT NULL DEFAULT 'flood', -- flood, earthquake, cyclone, etc.
    severity VARCHAR(30) NOT NULL DEFAULT 'high', -- critical, high, medium, low
    status VARCHAR(30) NOT NULL DEFAULT 'active', -- active, monitoring, contained, resolved
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE,
    incident_commander_id UUID REFERENCES users(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. EMERGENCY REPORTS (Citizen and authority incident submissions)
CREATE TABLE IF NOT EXISTS emergency_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    citizen_id UUID REFERENCES users(id) ON DELETE SET NULL,
    reporter_name VARCHAR(150),
    reporter_contact VARCHAR(50),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    disaster_type VARCHAR(50) NOT NULL DEFAULT 'flood',
    location_name VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    -- Reverse geocoding address fields
    display_address TEXT,
    neighbourhood TEXT,
    locality TEXT,
    city TEXT,
    district TEXT,
    state TEXT,
    country TEXT,
    postal_code VARCHAR(20),
    geocoding_status VARCHAR(20),
    affected_count INTEGER NOT NULL DEFAULT 1 CHECK (affected_count > 0),
    severity VARCHAR(30) NOT NULL DEFAULT 'high', -- critical, high, medium, low
    status VARCHAR(30) NOT NULL DEFAULT 'pending', -- pending, ai_analyzed, verified, assigned, responding, resolved
    incident_id UUID REFERENCES disaster_incidents(id) ON DELETE SET NULL,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS emergency_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    citizen_id UUID REFERENCES users(id) ON DELETE SET NULL,
    reporter_name VARCHAR(150),
    reporter_contact VARCHAR(50),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    disaster_type VARCHAR(50) NOT NULL DEFAULT 'flood',
    location_name VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    affected_count INTEGER NOT NULL DEFAULT 1 CHECK (affected_count >= 0),
    severity VARCHAR(30) NOT NULL DEFAULT 'high', -- critical, high, medium, low
    status VARCHAR(30) NOT NULL DEFAULT 'pending', -- pending, ai_analyzed, verified, assigned, responding, resolved
    incident_id UUID REFERENCES disaster_incidents(id) ON DELETE SET NULL,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON emergency_reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_severity ON emergency_reports(severity);
CREATE INDEX IF NOT EXISTS idx_reports_created ON emergency_reports(created_at DESC);

-- 5. EMERGENCY CLASSIFICATIONS (AI Analysis & Explainability Engine)
CREATE TABLE IF NOT EXISTS emergency_classifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID UNIQUE NOT NULL REFERENCES emergency_reports(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL, -- Flood rescue, Medical emergency, Trapped individuals, Evacuation, etc.
    suggested_priority VARCHAR(30) NOT NULL, -- Critical, High, Medium, Low
    confidence_score DECIMAL(5, 4) NOT NULL, -- 0.0000 to 1.0000 statistically grounded
    extracted_people_count INTEGER,
    has_injuries BOOLEAN DEFAULT FALSE,
    has_trapped BOOLEAN DEFAULT FALSE,
    requires_medical BOOLEAN DEFAULT FALSE,
    requires_rescue_team BOOLEAN DEFAULT TRUE,
    requires_boat BOOLEAN DEFAULT FALSE,
    requires_food_water BOOLEAN DEFAULT FALSE,
    explanation_factors JSONB NOT NULL DEFAULT '[]', -- List of extracted features triggering severity
    model_version VARCHAR(50) NOT NULL DEFAULT 'flood-nlp-rules-v1.2',
    is_human_verified BOOLEAN DEFAULT FALSE,
    verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMP WITH TIME ZONE,
    authority_priority_override VARCHAR(30),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. RESCUE TEAMS
CREATE TABLE IF NOT EXISTS rescue_teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) UNIQUE NOT NULL,
    commander_id UUID REFERENCES users(id) ON DELETE SET NULL,
    base_location_name VARCHAR(200) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 10,
    capabilities TEXT[] DEFAULT '{"water_rescue", "first_aid"}',
    vehicle_type VARCHAR(50) NOT NULL DEFAULT 'boat', -- boat, all_terrain_truck, helicopter, rescue_van
    availability_status VARCHAR(30) NOT NULL DEFAULT 'available', -- available, assigned, en_route, on_scene, returning
    contact_phone VARCHAR(30),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. RESCUE TEAM MEMBERS
CREATE TABLE IF NOT EXISTS rescue_team_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID NOT NULL REFERENCES rescue_teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    full_name VARCHAR(150) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    phone VARCHAR(30),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. TEAM LOCATIONS (Real-time telemetry history)
CREATE TABLE IF NOT EXISTS team_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID NOT NULL REFERENCES rescue_teams(id) ON DELETE CASCADE,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_team_locations_team ON team_locations(team_id, recorded_at DESC);

-- 9. RESOURCES (Master Catalog)
CREATE TABLE IF NOT EXISTS resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL, -- water, food, medical, vehicle, equipment, shelter_kit
    unit VARCHAR(30) NOT NULL, -- packs, litres, vehicles, kits
    total_quantity INTEGER NOT NULL CHECK (total_quantity >= 0),
    available_quantity INTEGER NOT NULL CHECK (available_quantity >= 0),
    storage_location_name VARCHAR(200) NOT NULL,
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. RESOURCE INVENTORY LOG
CREATE TABLE IF NOT EXISTS resource_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
    change_type VARCHAR(50) NOT NULL, -- replenishment, dispatch, return, damaged
    quantity_changed INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. EMERGENCY ASSIGNMENTS (Mission Dispatch)
CREATE TABLE IF NOT EXISTS emergency_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES emergency_reports(id) ON DELETE CASCADE,
    team_id UUID REFERENCES rescue_teams(id) ON DELETE SET NULL,
    assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
    approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'recommended', -- recommended, approved, rejected, en_route, on_scene, completed
    ai_recommendation_reason TEXT,
    estimated_travel_minutes INTEGER,
    estimated_distance_km DECIMAL(6, 2),
    route_is_estimated BOOLEAN DEFAULT TRUE,
    mission_notes TEXT,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. RESOURCE ASSIGNMENTS (Specific supplies allocated per mission)
CREATE TABLE IF NOT EXISTS resource_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assignment_id UUID NOT NULL REFERENCES emergency_assignments(id) ON DELETE CASCADE,
    resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE RESTRICT,
    quantity_assigned INTEGER NOT NULL CHECK (quantity_assigned > 0),
    returned_quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. SHELTERS
CREATE TABLE IF NOT EXISTS shelters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    address VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    total_capacity INTEGER NOT NULL CHECK (total_capacity > 0),
    current_occupancy INTEGER NOT NULL DEFAULT 0 CHECK (current_occupancy >= 0),
    has_medical_facility BOOLEAN DEFAULT FALSE,
    has_power BOOLEAN DEFAULT TRUE,
    has_clean_water BOOLEAN DEFAULT TRUE,
    contact_phone VARCHAR(30),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 14. SHELTER OCCUPANCY LOG
CREATE TABLE IF NOT EXISTS shelter_occupancy (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shelter_id UUID NOT NULL REFERENCES shelters(id) ON DELETE CASCADE,
    occupancy_count INTEGER NOT NULL,
    recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. HOSPITALS
CREATE TABLE IF NOT EXISTS hospitals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    address VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    total_beds INTEGER NOT NULL CHECK (total_beds > 0),
    available_beds INTEGER NOT NULL CHECK (available_beds >= 0),
    icu_capacity INTEGER NOT NULL DEFAULT 0,
    has_emergency_dept BOOLEAN DEFAULT TRUE,
    contact_phone VARCHAR(30),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 16. EMERGENCY STATUS HISTORY (Immutable audit trail)
CREATE TABLE IF NOT EXISTS emergency_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES emergency_reports(id) ON DELETE CASCADE,
    changed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    from_status VARCHAR(50),
    to_status VARCHAR(50) NOT NULL,
    note TEXT,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 17. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_target VARCHAR(50), -- broadcast to specific role if user_id is null
    type VARCHAR(50) NOT NULL, -- critical_alert, mission_assigned, status_update, shortage_warning
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    related_report_id UUID REFERENCES emergency_reports(id) ON DELETE SET NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 18. AUDIT LOGS (Security and tamper detection)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- LOGIN, REPORT_SUBMIT, CLASSIFICATION_OVERRIDE, MISSION_APPROVE, RESOURCE_ASSIGN
    resource_type VARCHAR(100),
    resource_id VARCHAR(100),
    ip_address VARCHAR(50),
    user_agent TEXT,
    payload_snapshot JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
