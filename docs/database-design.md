# Database Design & Entity Relationship Architecture
## PostgreSQL 16 + PostGIS Spatial Schema

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    users ||--o{ emergency_reports : submits
    users ||--o{ audit_logs : generates
    users ||--o{ rescue_teams : commands
    roles ||--o{ users : assigns
    
    disaster_incidents ||--o{ emergency_reports : contains
    emergency_reports ||--|| emergency_classifications : analyzed_by
    emergency_reports ||--o{ emergency_status_history : tracks
    emergency_reports ||--o{ emergency_assignments : dispatches
    
    rescue_teams ||--o{ emergency_assignments : assigned_to
    rescue_teams ||--o{ rescue_team_members : contains
    rescue_teams ||--o{ team_locations : reports
    
    emergency_assignments ||--o{ resource_assignments : provisions
    resources ||--o{ resource_assignments : drawn_from
    resources ||--o{ resource_inventory : audits
    
    shelters ||--o{ shelter_occupancy : logs
```

---

## 2. Table Data Dictionary (Summary)

### 1. `roles`
Stores role names for RBAC (`citizen`, `authority`, `rescue_team`, `admin`).

### 2. `users`
- `id` (UUID PK): Unique user identifier
- `email` (VARCHAR(255) UNIQUE): Login identity
- `password_hash` (VARCHAR(255)): Bcrypt salted hash (cost: 12)
- `full_name` (VARCHAR(150)): Official name
- `role_id` (INTEGER FK): Points to `roles(id)`

### 3. `emergency_reports`
- `id` (UUID PK): Primary key
- `citizen_id` (UUID FK): Nullable reporter user ID
- `title` (VARCHAR(255)): Incident headline
- `description` (TEXT): Full field description
- `location_name` (VARCHAR(255)): Landmark descriptor
- `latitude` / `longitude` (DECIMAL(10, 7)): PostGIS coordinates
- `affected_count` (INTEGER): Number of people at risk
- `severity` (VARCHAR(30)): Critical, High, Medium, Low
- `status` (VARCHAR(30)): pending, ai_analyzed, verified, assigned, responding, resolved

### 4. `emergency_classifications`
- `report_id` (UUID FK, UNIQUE): Link to report
- `category` (VARCHAR(100)): Flood rescue, Medical emergency, etc.
- `suggested_priority` (VARCHAR(30)): AI recommended severity
- `confidence_score` (DECIMAL(5, 4)): Statistically grounded confidence
- `requires_boat` (BOOLEAN): Motorized watercraft required
- `has_injuries` (BOOLEAN): Acute injuries reported
- `explanation_factors` (JSONB): Array of extracted justification factors
- `is_human_verified` (BOOLEAN): Commander signoff flag

### 5. `rescue_teams`
- `name` (VARCHAR(150) UNIQUE): Squad callsign
- `base_location_name` (VARCHAR(200)): Fire/Rescue outpost station
- `latitude` / `longitude` (DECIMAL(10, 7)): Outpost coordinates
- `capacity` (INTEGER): Evacuation passenger capacity
- `capabilities` (TEXT[]): water_rescue, medical, diving, heavy_lifting
- `vehicle_type` (VARCHAR(50)): boat, truck, ambulance
- `availability_status` (VARCHAR(30)): available, assigned, en_route, on_scene

### 6. `resources` & `resource_assignments`
- Master catalog of inflatable motorized boats, clean drinking water Jerrycans, food ration packs, and trauma kits.
- Stores total quantity and available quantity with transactional audit logging.

### 7. `shelters` & `hospitals`
- Tracks maximum capacity vs current occupancy and available hospital beds with ICU units.

### 8. `audit_logs`
- Immutable audit log storing timestamp, user ID, operational action, IP address, user agent, and JSON snapshot payload.

