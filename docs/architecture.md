# AI-Powered Disaster Response & Resource Allocation System
## System Architecture & Technical Specifications

> **Sector Focus:** Urban Monsoon Flash Floods (Bengaluru Lake Basin Scenario)  
> **Type:** Real-Time Decision-Support Platform with Human-in-the-Loop Governance  
> **Compliance:** Zero fabricated metrics • Zero ungrounded AI claims • PostGIS Spatial Standards

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph Citizens ["1. Citizen & Field Reporting Tier"]
        C1["Citizen Portal (Web)"] -->|GPS + Disaster Narrative| API_GATEWAY["Express API Gateway (Port 3001)"]
        C2["Field Volunteers"] -->|Incident Updates| API_GATEWAY
    end

    subgraph Security ["2. Edge Security & Transport"]
        API_GATEWAY --> SEC_HELMET["Helmet Security Headers"]
        API_GATEWAY --> SEC_CORS["CORS Policy Validation"]
        API_GATEWAY --> SEC_RATE["Rate Limiter (Brute-force / Spam Guard)"]
        API_GATEWAY --> SEC_SAN["XSS Payload Sanitizer"]
        API_GATEWAY --> SEC_JWT["JWT Authentication & RBAC Guard"]
    end

    subgraph CoreBackend ["3. Main Backend & Orchestration (Node.js/Express)"]
        SEC_JWT --> S_REPORT["Emergency Incident Service"]
        SEC_JWT --> S_ALLOC["Tactical Dispatch Service"]
        SEC_JWT --> S_INV["Relief Inventory Manager"]
        SEC_JWT --> S_AUDIT["Immutable Audit Logger"]
    end

    subgraph AIService ["4. AI & NLP Microservice (FastAPI / Port 8000)"]
        S_REPORT -->|REST POST| AI_NLP["NLP Feature Extractor"]
        AI_NLP --> AI_TRIAGE["Explainable Severity Scorer"]
        AI_TRIAGE --> AI_CAP["Resource Requirement Inferencer"]
        S_ALLOC -->|Optimization Request| AI_OPT["OR-Tools / Haversine Distance Engine"]
    end

    subgraph DataTier ["5. Data & Geospatial Persistence Tier"]
        S_REPORT --> DB_POSTGIS[("PostgreSQL 16 + PostGIS")]
        S_ALLOC --> DB_POSTGIS
        S_INV --> DB_POSTGIS
        S_AUDIT --> DB_POSTGIS
        DB_POSTGIS -.->|Local Development Fallback| DB_MEM["Resilient In-Memory Spatial Store"]
    end

    subgraph Telemetry ["6. Real-Time Telemetry & WebSocket Bus"]
        CoreBackend --> WS_HUB["Socket.IO Server"]
        WS_HUB -->|Live Alert Broadcast| UI_CMD["Disaster Command Center (React)"]
        WS_HUB -->|Mission En-Route Push| UI_SQUAD["Rescue Squad PWA"]
    end

    subgraph Authorities ["7. Decision Authority Tier"]
        UI_CMD -->|Human Approval / Override| S_ALLOC
        UI_CMD -->|Status Verification| S_REPORT
    end
```

---

## 2. Core Emergency Workflow (Data Flow Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor Citizen as Citizen / Observer
    participant Frontend as React Client
    participant Express as Express Backend (:3001)
    participant FastAPI as AI Service (:8000)
    participant Database as PostGIS / DB
    actor Authority as Disaster Commander
    participant Team as Rescue Squad

    Citizen->>Frontend: Enters emergency description + GPS
    Frontend->>Express: POST /api/v1/emergencies (Sanitized)
    Express->>FastAPI: POST /ai/classify-emergency
    FastAPI-->>Express: Extracted features + Explainable Priority
    Express->>Database: INSERT into emergency_reports & classifications
    Express-->>Frontend: Broadcast socket event `emergency:new`
    Authority->>Frontend: Reviews incident dossier & AI triage factors
    Authority->>Frontend: Clicks "Optimize Allocation"
    Frontend->>Express: POST /api/v1/assignments/recommend
    Express->>FastAPI: POST /ai/resource-recommendation
    FastAPI-->>Express: Optimal team + Travel Time + Deficits
    Express-->>Frontend: Returns Feasibility Score & Equipment
    Authority->>Frontend: Clicks "Approve & Dispatch"
    Frontend->>Express: POST /api/v1/assignments/approve
    Express->>Database: Deduct warehouse inventory + Set team ASSIGNED
    Express-->>Team: WebSocket push `assignment:approved`
    Express-->>Frontend: Broadcast socket event `assignment:approved`
```

---

## 3. Technology Stack Reference Table

| Layer | Component | Specification | Purpose |
|---|---|---|---|
| **Frontend** | React 19 + TypeScript | Strict typing, Hooks architecture | Real-time command center interface |
| **Styling** | Tailwind CSS v4 | Dark slate navy, danger red, amber accents | High-contrast emergency room UX (No purple, no pill shapes) |
| **Maps** | Leaflet.js + OSM | OpenStreetMap tiles, SVG divIcons | Incident pins, radius circles, and tactical routes |
| **Charts** | Recharts | Bar charts, line graphs | Incident distribution & inventory burn rate |
| **Backend** | Node.js + Express | TypeScript, RESTful endpoints | Business logic, authentication, RBAC, inventory |
| **WebSockets** | Socket.IO | Bi-directional event broadcasting | Real-time field telemetry without client polling |
| **AI / NLP** | Python 3.13 + FastAPI | Pydantic v2 schemas, Regex NLP | Entity extraction (people count, trapped, injuries) |
| **Optimization** | Spatial Haversine / LP | Distance and multi-criteria scoring | Rescue team proximity, skill matching, deficit warnings |
| **Database** | PostgreSQL 16 + PostGIS | 18 normalized relational tables | Geospatial indexing, transactions, audit logs |

---

## 4. Security Hardening Matrix

| Security Domain | Implementation | Threat Mitigated |
|---|---|---|
| **Transport Headers** | `helmet()` with strict content settings | MIME-sniffing, clickjacking, protocol downgrade |
| **Cross-Origin Requests** | Explicit CORS allowlists | Unauthorized cross-domain resource access |
| **Brute Force Protection** | `express-rate-limit` (20 attempts / 15m) | Credential stuffing on `/api/v1/auth/login` |
| **Input Sanitization** | Regex HTML/Script tag stripper | Stored and Reflected Cross-Site Scripting (XSS) |
| **Credential Storage** | `bcrypt` (12 rounds) salted password hashing | Rainbow table and hash dictionary attacks |
| **Session Integrity** | Short-lived JWTs (24h) with secret signing | Session hijacking and privilege elevation |
| **Role Guard (RBAC)** | Express middleware per endpoint (`requireRole`) | Unauthorized citizen access to admin routes |
| **Inventory Concurrency** | Atomic in-memory & SQL transaction checks | Double-allocation of rescue boats and gear |

