# AI-Powered Disaster Response & Resource Allocation System
> Operational Decision-Support Infrastructure for Flood Emergency Management & Tactical Resource Optimization

[![Node.js Version](https://img.shields.io/badge/Node.js-v22+-green.svg)](https://nodejs.org)
[![Python Version](https://img.shields.io/badge/Python-3.11%20%7C%203.13-blue.svg)](https://www.python.org)
[![React Version](https://img.shields.io/badge/React-19.2-cyan.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4.3-38bdf8.svg)](https://tailwindcss.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688.svg)](https://fastapi.tiangolo.com)
[![License](https://img.shields.io/badge/License-MIT-slate.svg)](LICENSE)

---

## 1. System Overview

During catastrophic natural disasters, disaster management authorities face high-volume, chaotic citizen calls. Traditional dispatch relies on manual phone logging, subjective triage, and disconnected spreadsheets, leading to tragic dispatch delays and misallocated rescue supplies.

The **AI-Powered Disaster Response & Resource Allocation System** is an end-to-end, production-grade emergency management prototype. It combines:
- **Citizen Field Ingestion:** Intuitive incident reporting with automatic GPS capture.
- **Explainable AI Triage:** Natural language extraction of trapped casualties, acute injuries, and shallow-draft motorized boat requirements.
- **Resource Optimization Engine:** Multi-criteria constraint-based squad matching and warehouse supply provisioning.
- **Interactive GIS Mapping:** Real-time Leaflet mapping of incidents, rescue squads, hospital beds, and shelter capacities.
- **Human-in-the-Loop Authority Governance:** Algorithmic recommendations require authorized human approval before life-critical field dispatches are committed.

---

## 2. Architecture & Monorepo Structure

```
AI-Disaster-Response-System/
├── frontend/                     # React 19 + TypeScript + Tailwind CSS v4
│   ├── src/
│   │   ├── components/
│   │   │   ├── allocations/      # Resource allocation optimization modals
│   │   │   ├── dashboard/        # Live metrics, telemetry, and charts
│   │   │   ├── layout/           # Sidebar, Header, Navigation
│   │   │   ├── map/              # Leaflet GIS layer with incident circles
│   │   │   └── reports/          # Report submission and incident dossiers
│   │   ├── context/              # Authentication & User State
│   │   ├── pages/                # Landing, Dashboard, Emergency, Legal
│   │   └── services/             # Axios API client & Socket.IO telemetry
│   └── package.json
│
├── backend/                      # Node.js + Express + TypeScript + Socket.IO
│   ├── src/
│   │   ├── config/               # Resilient In-Memory & PostgreSQL dual adapter
│   │   ├── controllers/          # Auth, Emergencies, Teams, Resources, Analytics
│   │   ├── middleware/           # JWT, RBAC, Helmet, Sanitizer, Audit Logger
│   │   ├── routes/               # REST API route handlers
│   │   ├── services/             # AI NLP triage engine & Optimization logic
│   │   ├── sockets/              # Socket.IO real-time event dispatcher
│   │   └── server.ts             # Server entry point
│   └── package.json
│
├── ai-service/                   # Python FastAPI AI & Optimization Microservice
│   ├── app/
│   │   ├── classifier.py         # Explainable NLP feature extractor & Benchmark
│   │   ├── allocator.py          # Spatial Haversine & Constraint optimizer
│   │   ├── schemas.py            # Pydantic v2 schemas
│   │   └── main.py               # FastAPI application
│   └── requirements.txt
│
├── database/                     # PostgreSQL + PostGIS Schemas & Seeds
│   ├── schema.sql                # Complete 18-table relational schema
│   └── seeds/
│       └── seed_data.sql         # Authentic Bengaluru flood scenario records
│
├── docs/                         # Comprehensive Technical Deliverables
│   ├── architecture.md           # Mermaid system diagrams & data flow
│   ├── api-documentation.md      # Full REST API contracts & sample payloads
│   ├── database-design.md        # Entity-Relationship diagram & dictionary
│   └── hackathon-pitch-and-demo.md # 3-minute pitch script & Judge Q&A
│
├── .env.example                  # Environment configuration template
└── README.md
```

---

## 3. Quick Start Guide

### Prerequisites
- **Node.js:** v18+ (tested on v22.20.0)
- **Python:** 3.10+ (tested on 3.13.7)
- **Package Manager:** npm

### Running the Services

#### 1. Backend Server (Port 3001)
```bash
cd backend
npm install
npm run build
npm start
# Server listens at http://localhost:3001/api/v1
```

#### 2. Python AI & Optimization Service (Port 8000)
```bash
cd ai-service
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
# API docs available at http://localhost:8000/docs
```

#### 3. Frontend Web Application (Port 5173)
```bash
cd frontend
npm install
npm run dev
# Open http://localhost:5173 in your browser
```

---

## 4. Evaluation Personas (Demo Accounts)

For rapid hackathon demonstration, the login screen (`/login`) includes one-click persona auto-fill buttons:

| Persona | Email | Password | Role / Access |
|---|---|---|---|
| **NDRF Triage Officer** | `officer.anita@disasterresponse.gov.in` | `Emergency@2026` | Authority (Verify triage & dispatch) |
| **System Administrator** | `admin@disasterresponse.gov.in` | `Emergency@2026` | Administrator (Full governance) |
| **Field Rescue Squad** | `team.bravo@disasterresponse.gov.in` | `Emergency@2026` | Rescue Team (Status reporting) |
| **Citizen User** | `citizen.priya@outlook.com` | `Emergency@2026` | Citizen (Incident submission) |

---

## 5. Security & Verification Audit

- **Input Sanitization:** Deep recursive sanitization against XSS in request bodies and query parameters.
- **Rate Limiting:** Auth brute-force protection (20 req / 15m) and emergency submission spam throttling (15 req / 5m).
- **Transport Headers:** Strict security headers via `helmet()` with nosniff and frame protection.
- **Credential Protection:** Passwords hashed with `bcrypt` (12 rounds). Zero secrets committed to git history.
- **Design Integrity:** Professional emergency command center theme (dark slate, danger red, amber warning, emerald green). Zero purple gradients, zero pill buttons, zero fake reviews/counters, zero emoji icons in production UI.
- **Legal Compliance:** Standalone Privacy Policy (`/privacy-policy`) and Terms of Use (`/terms-and-conditions`).

---

## 6. License
Developed for Emergency Disaster Response & Humanitarian Relief. Open-source under the MIT License.
