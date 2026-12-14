# API Documentation & Contracts
## Disaster Response Command Center REST API

- **Base URL:** `http://localhost:3001/api/v1`
- **AI Microservice URL:** `http://localhost:8000/ai`
- **Authentication Scheme:** Bearer Token (`Authorization: Bearer <JWT>`)

---

## 1. Authentication Endpoints

### `POST /auth/register`
Creates a citizen account.
- **Access:** Public (Rate limited: 20 req / 15 min)
- **Request Body:**
```json
{
  "full_name": "Priya Venkatesh",
  "email": "citizen.priya@outlook.com",
  "phone": "+91 98450 78901",
  "password": "Emergency@2026",
  "role": "citizen"
}
```
- **Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "44444444-4444-4444-4444-444444444444",
      "email": "citizen.priya@outlook.com",
      "full_name": "Priya Venkatesh",
      "role": "citizen"
    }
  }
}
```

### `POST /auth/login`
Authenticates a user and issues a signed JWT.
- **Access:** Public (Rate limited: 20 req / 15 min)
- **Request Body:**
```json
{
  "email": "officer.anita@disasterresponse.gov.in",
  "password": "Emergency@2026"
}
```

---

## 2. Emergency Incident Endpoints

### `POST /emergencies`
Logs a new incident report and triggers automated AI NLP triage.
- **Access:** Public / Citizen (Rate limited: 15 req / 5 min)
- **Request Body:**
```json
{
  "title": "5 People Trapped in Inundated Residence with Injured Elder",
  "description": "Ground floor home flooded near Bellandur lake. One person has severe leg fracture.",
  "disaster_type": "flood",
  "location_name": "Bellandur Lake Road, Ward 150, Bengaluru",
  "latitude": 12.9352,
  "longitude": 77.6772,
  "affected_count": 5
}
```
- **Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "id": "b1111111-0000-0000-0000-000000000001",
    "title": "5 People Trapped in Inundated Residence with Injured Elder",
    "severity": "critical",
    "status": "ai_analyzed",
    "classification": {
      "category": "Flood Rescue & Emergency Medical",
      "suggested_priority": "critical",
      "confidence_score": 0.942,
      "requires_boat": true,
      "has_injuries": true,
      "explanation_factors": [
        "Direct threat to human life detected from ground floor inundation",
        "Trapped occupants verified (5 count)",
        "Severe injury reported (fracture requires immobilization and stretcher)"
      ]
    }
  }
}
```

### `GET /emergencies`
Lists emergency reports with optional query filters.
- **Parameters:** `status`, `severity`, `disaster_type`, `search`, `page`, `limit`
- **Access:** Public Monitoring / Authorities

### `PATCH /emergencies/:id/status`
Updates operational status or overrides triage severity with an audit note.
- **Access:** Authority, Admin, Rescue Team (`requireRole`)
- **Request Body:**
```json
{
  "status": "verified",
  "severity_override": "critical",
  "note": "Verified by phone with Ward Warden Somesh."
}
```

---

## 3. Rescue Teams Endpoints

### `GET /teams`
Retrieves list of field squads and availability status.

### `PATCH /teams/:id/availability`
Updates team operational status (`available`, `assigned`, `en_route`, `on_scene`, `returning`).
- **Access:** Rescue Team, Authority, Admin

---

## 4. Resource Allocation & Dispatch Endpoints

### `POST /assignments/recommend`
Runs multi-criteria optimization against available teams and warehouse inventory.
- **Access:** Authority, Admin
- **Request Body:** `{ "report_id": "b1111111-0000-0000-0000-000000000001" }`
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "assignment": {
      "id": "asgn-9428-1182",
      "report_id": "b1111111-0000-0000-0000-000000000001",
      "team_id": "t1111111-0000-0000-0000-000000000001",
      "status": "recommended",
      "estimated_travel_minutes": 18,
      "estimated_distance_km": 6.8
    },
    "selected_team": {
      "name": "NDRF Alpha Rapid Response Unit",
      "vehicle_type": "boat"
    },
    "allocated_resources": [
      { "resource_name": "Inflatable Motorized Rescue Boats", "quantity": 1 },
      { "resource_name": "Field Paramedic Trauma Kits", "quantity": 2 }
    ],
    "shortages": [],
    "feasibility_score": 92,
    "reasoning": "Selected NDRF Alpha Rapid Response Unit located at Ulsoor Lake Station (6.8 km away, est. travel: 18 mins). Team is equipped with aquatic water-rescue craft matching flood terrain."
  }
}
```

### `POST /assignments/approve`
Ratifies dispatch recommendation: deducts warehouse stock and sets team status to `assigned`.
- **Access:** Authority, Admin
- **Request Body:**
```json
{
  "assignment_id": "asgn-9428-1182",
  "notes": "Deploy squad via Ring Road bypass to avoid 80ft road water surge."
}
```

---

## 5. Analytics & Live Telemetry Endpoints

### `GET /analytics/overview`
Returns live calculated metrics across incidents, teams, beds, and inventory.
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "metrics": {
      "total_reports": 3,
      "critical_emergencies": 2,
      "high_emergencies": 1,
      "total_people_affected": 58,
      "available_rescue_teams": 4,
      "shelter_occupancy_rate": 56,
      "available_hospital_beds": 234,
      "resource_availability_rate": 80
    },
    "system_status": "OPERATIONAL"
  }
}
```

