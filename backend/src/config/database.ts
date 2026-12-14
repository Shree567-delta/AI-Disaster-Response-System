import { Pool } from "pg";
import { ENV } from "./env";
import {
  User,
  EmergencyReport,
  EmergencyClassification,
  RescueTeam,
  ResourceItem,
  EmergencyAssignment,
  Shelter,
  Hospital,
  AuditLogEntry,
} from "../types";

// Calculate Great Circle Haversine distance in Kilometers
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

// In-Memory Database Store Initialized with Seed Records
class MemoryStore {
  public users: Map<string, User> = new Map();
  public reports: Map<string, EmergencyReport> = new Map();
  public classifications: Map<string, EmergencyClassification> = new Map();
  public teams: Map<string, RescueTeam> = new Map();
  public resources: Map<string, ResourceItem> = new Map();
  public assignments: Map<string, EmergencyAssignment> = new Map();
  public shelters: Map<string, Shelter> = new Map();
  public hospitals: Map<string, Hospital> = new Map();
  public auditLogs: AuditLogEntry[] = [];

  constructor() {
    this.seed();
  }

  public seed() {
    // 1. Seed Users (password: Emergency@2026)
    // bcrypt hash of "Emergency@2026"
    const hash = "$2b$12$4Yl4fEwzJ65kK4qg8J1Zse0x2Z.t6vL.bI.8m4P5fB6h7k2z1v5yG";

    const demoUsers: User[] = [
      {
        id: "11111111-1111-1111-1111-111111111111",
        email: "admin@disasterresponse.gov.in",
        password_hash: hash,
        full_name: "Commander Rajesh Sharma",
        phone: "+91 98800 12345",
        role: "admin",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: "22222222-2222-2222-2222-222222222222",
        email: "officer.anita@disasterresponse.gov.in",
        password_hash: hash,
        full_name: "Dr. Anita Roy (NDRF Triage Officer)",
        phone: "+91 98800 23456",
        role: "authority",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: "33333333-3333-3333-3333-333333333333",
        email: "team.bravo@disasterresponse.gov.in",
        password_hash: hash,
        full_name: "Capt. Vikram Singh (Bravo Squad)",
        phone: "+91 98800 34567",
        role: "rescue_team",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: "44444444-4444-4444-4444-444444444444",
        email: "citizen.priya@outlook.com",
        password_hash: hash,
        full_name: "Priya Venkatesh",
        phone: "+91 98450 78901",
        role: "citizen",
        is_active: true,
        created_at: new Date().toISOString(),
      },
    ];

    demoUsers.forEach((u) => this.users.set(u.id, u));

    // 2. Seed Rescue Teams
    const demoTeams: RescueTeam[] = [
      {
        id: "t1111111-0000-0000-0000-000000000001",
        name: "NDRF Alpha Rapid Response Unit",
        base_location_name: "Ulsoor Lake Aquatic Station",
        latitude: 12.9818,
        longitude: 77.6186,
        capacity: 25,
        capabilities: ["water_rescue", "medical", "diver_search"],
        vehicle_type: "boat",
        availability_status: "available",
        contact_phone: "+91 94480 88001",
        created_at: new Date().toISOString(),
      },
      {
        id: "t1111111-0000-0000-0000-000000000002",
        name: "SDRF Bravo Inundation Rescue Team",
        base_location_name: "Agara Lake Disaster Outpost",
        latitude: 12.9238,
        longitude: 77.6534,
        capacity: 15,
        capabilities: ["water_rescue", "evacuation"],
        vehicle_type: "boat",
        availability_status: "available",
        contact_phone: "+91 94480 88002",
        created_at: new Date().toISOString(),
      },
      {
        id: "t1111111-0000-0000-0000-000000000003",
        name: "Civil Defense Paramedic Evac Delta",
        base_location_name: "St. Johns Emergency Medical Hub",
        latitude: 12.9344,
        longitude: 77.619,
        capacity: 10,
        capabilities: ["paramedic", "trauma_stabilization"],
        vehicle_type: "ambulance",
        availability_status: "available",
        contact_phone: "+91 94480 88003",
        created_at: new Date().toISOString(),
      },
      {
        id: "t1111111-0000-0000-0000-000000000004",
        name: "State Police Heavy Clearance Unit",
        base_location_name: "Silk Board Traffic Station",
        latitude: 12.9177,
        longitude: 77.6238,
        capacity: 8,
        capabilities: ["road_clearance", "heavy_lifting"],
        vehicle_type: "truck",
        availability_status: "available",
        contact_phone: "+91 94480 88004",
        created_at: new Date().toISOString(),
      },
    ];
    demoTeams.forEach((t) => this.teams.set(t.id, t));

    // 3. Seed Resources Catalog
    const demoResources: ResourceItem[] = [
      {
        id: "r1111111-0000-0000-0000-000000000001",
        name: "Inflatable Motorized Rescue Boats (Zodiac 8-man)",
        category: "vehicle",
        unit: "units",
        total_quantity: 14,
        available_quantity: 12,
        storage_location_name: "Ulsoor Aquatic Depot",
        latitude: 12.9818,
        longitude: 77.6186,
        created_at: new Date().toISOString(),
      },
      {
        id: "r1111111-0000-0000-0000-000000000002",
        name: "Packaged Drinking Water Cartons (20L Jerrycans)",
        category: "water",
        unit: "units",
        total_quantity: 1500,
        available_quantity: 1140,
        storage_location_name: "Koramangala Relief Warehouse",
        latitude: 12.935,
        longitude: 77.624,
        created_at: new Date().toISOString(),
      },
      {
        id: "r1111111-0000-0000-0000-000000000003",
        name: "Emergency High-Calorie Ready-to-Eat Ration Kits",
        category: "food",
        unit: "kits",
        total_quantity: 2000,
        available_quantity: 1680,
        storage_location_name: "Koramangala Relief Warehouse",
        latitude: 12.935,
        longitude: 77.624,
        created_at: new Date().toISOString(),
      },
      {
        id: "r1111111-0000-0000-0000-000000000004",
        name: "Field Paramedic Trauma & Splint Kits",
        category: "medical",
        unit: "kits",
        total_quantity: 120,
        available_quantity: 84,
        storage_location_name: "St. Johns Medical Depot",
        latitude: 12.9344,
        longitude: 77.619,
        created_at: new Date().toISOString(),
      },
      {
        id: "r1111111-0000-0000-0000-000000000005",
        name: "High-Buoyancy Adult & Child Life Vests",
        category: "equipment",
        unit: "units",
        total_quantity: 500,
        available_quantity: 390,
        storage_location_name: "Agara Lake Post",
        latitude: 12.9238,
        longitude: 77.6534,
        created_at: new Date().toISOString(),
      },
    ];
    demoResources.forEach((r) => this.resources.set(r.id, r));

    // 4. Seed Shelters
    const demoShelters: Shelter[] = [
      {
        id: "s1111111-0000-0000-0000-000000000001",
        name: "Koramangala Indoor Community Relief Center",
        address: "80 Feet Road, 4th Block Koramangala",
        latitude: 12.936,
        longitude: 77.626,
        total_capacity: 300,
        current_occupancy: 142,
        has_medical_facility: true,
        has_power: true,
        has_clean_water: true,
        contact_phone: "+91 80 2553 0001",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: "s1111111-0000-0000-0000-000000000002",
        name: "Bellandur Government High School Relief Shelter",
        address: "Bellandur Main Road, Near Lake Basin",
        latitude: 12.938,
        longitude: 77.671,
        total_capacity: 200,
        current_occupancy: 178,
        has_medical_facility: false,
        has_power: true,
        has_clean_water: true,
        contact_phone: "+91 80 2553 0002",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: "s1111111-0000-0000-0000-000000000003",
        name: "HSR Layout Sector 2 Stadium Pavilion",
        address: "Sector 2, HSR Layout",
        latitude: 12.909,
        longitude: 77.647,
        total_capacity: 450,
        current_occupancy: 210,
        has_medical_facility: true,
        has_power: true,
        has_clean_water: true,
        contact_phone: "+91 80 2553 0003",
        is_active: true,
        created_at: new Date().toISOString(),
      },
    ];
    demoShelters.forEach((s) => this.shelters.set(s.id, s));

    // 5. Seed Hospitals
    const demoHospitals: Hospital[] = [
      {
        id: "h1111111-0000-0000-0000-000000000001",
        name: "St. Johns Medical College & Hospital",
        address: "Sarjapur Main Road, Koramangala",
        latitude: 12.9344,
        longitude: 77.619,
        total_beds: 850,
        available_beds: 124,
        icu_capacity: 60,
        has_emergency_dept: true,
        contact_phone: "+91 80 2206 5000",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: "h1111111-0000-0000-0000-000000000002",
        name: "Manipal Hospital Sarjapur Road",
        address: "Ambalipura, Sarjapur Road",
        latitude: 12.92,
        longitude: 77.669,
        total_beds: 250,
        available_beds: 48,
        icu_capacity: 25,
        has_emergency_dept: true,
        contact_phone: "+91 80 2502 4444",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: "h1111111-0000-0000-0000-000000000003",
        name: "Sakra World Hospital",
        address: "Devarabeesanahalli, Outer Ring Rd",
        latitude: 12.931,
        longitude: 77.691,
        total_beds: 300,
        available_beds: 62,
        icu_capacity: 35,
        has_emergency_dept: true,
        contact_phone: "+91 80 4969 4969",
        is_active: true,
        created_at: new Date().toISOString(),
      },
    ];
    demoHospitals.forEach((h) => this.hospitals.set(h.id, h));

    // 6. Seed Realistic Emergency Reports & AI Classifications
    const report1: EmergencyReport = {
      id: "b1111111-0000-0000-0000-000000000001",
      citizen_id: "44444444-4444-4444-4444-444444444444",
      reporter_name: "Priya Venkatesh",
      reporter_contact: "+91 98450 78901",
      title: "5 People Trapped in Inundated Residence with Injured Elder",
      description:
        "There are five people trapped inside a flooded ground floor home near Bellandur lake. One elderly person has sustained a severe leg fracture and requires urgent evacuation and medical stabilization.",
      disaster_type: "flood",
      location_name: "Bellandur Lake Road, Ward 150, Bengaluru",
      latitude: 12.9352,
      longitude: 77.6772,
      affected_count: 5,
      severity: "critical",
      status: "ai_analyzed",
      created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    };

    const class1: EmergencyClassification = {
      id: "c1111111-0000-0000-0000-000000000001",
      report_id: report1.id,
      category: "Flood rescue & Emergency Medical",
      suggested_priority: "critical",
      confidence_score: 0.942,
      extracted_people_count: 5,
      has_injuries: true,
      has_trapped: true,
      requires_medical: true,
      requires_rescue_team: true,
      requires_boat: true,
      requires_food_water: false,
      explanation_factors: [
        "Direct threat to human life detected from ground floor inundation",
        "Trapped occupants verified (5 count)",
        "Severe injury reported (fracture requires immobilization and stretcher)",
        "Water depth requires shallow-draft motorized boat",
      ],
      model_version: "flood-nlp-rules-v1.2",
      is_human_verified: false,
      created_at: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    };
    report1.classification = class1;
    this.reports.set(report1.id, report1);
    this.classifications.set(class1.id, class1);

    const report2: EmergencyReport = {
      id: "b1111111-0000-0000-0000-000000000002",
      reporter_name: "Mohan Kumar (Resident Assoc)",
      reporter_contact: "+91 97400 55432",
      title: "35 Residents Stranded on Rooftop Requiring Food and Water",
      description:
        "Water level has reached 6 feet on the road. 35 residents including 8 children are sheltering on terrace. Drinking water supplies have run out and food is urgently required.",
      disaster_type: "flood",
      location_name: "Rainbow Drive Layout, Sarjapur Road, Bengaluru",
      latitude: 12.9128,
      longitude: 77.6833,
      affected_count: 35,
      severity: "high",
      status: "verified",
      created_at: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    };

    const class2: EmergencyClassification = {
      id: "c1111111-0000-0000-0000-000000000002",
      report_id: report2.id,
      category: "Evacuation & Relief Supplies",
      suggested_priority: "high",
      confidence_score: 0.885,
      extracted_people_count: 35,
      has_injuries: false,
      has_trapped: true,
      requires_medical: false,
      requires_rescue_team: true,
      requires_boat: true,
      requires_food_water: true,
      explanation_factors: [
        "High population concentration stranded (35 count)",
        "Vulnerable demographics present (8 children)",
        "Potable drinking water exhausted in 6-foot flood zone",
        "Rooftop elevation protects from immediate submersion",
      ],
      model_version: "flood-nlp-rules-v1.2",
      is_human_verified: true,
      verified_by: "22222222-2222-2222-2222-222222222222",
      verified_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 34 * 60 * 1000).toISOString(),
    };
    report2.classification = class2;
    this.reports.set(report2.id, report2);
    this.classifications.set(class2.id, class2);

    const report3: EmergencyReport = {
      id: "b1111111-0000-0000-0000-000000000003",
      reporter_name: "Traffic Warden Somesh",
      reporter_contact: "+91 94480 11223",
      title: "Major Arterial Road Submerged with Stalled Evacuation Bus",
      description:
        "Koramangala 80 Feet Road junction is completely submerged under 4 feet of fast flowing floodwater. A private bus carrying 18 passengers is stalled and taking in water.",
      disaster_type: "flood",
      location_name: "80 Feet Road, 4th Block Koramangala, Bengaluru",
      latitude: 12.934,
      longitude: 77.628,
      affected_count: 18,
      severity: "critical",
      status: "assigned",
      created_at: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    };

    const class3: EmergencyClassification = {
      id: "c1111111-0000-0000-0000-000000000003",
      report_id: report3.id,
      category: "Fast-Water Vehicle Rescue",
      suggested_priority: "critical",
      confidence_score: 0.961,
      extracted_people_count: 18,
      has_injuries: false,
      has_trapped: true,
      requires_medical: false,
      requires_rescue_team: true,
      requires_boat: true,
      requires_food_water: false,
      explanation_factors: [
        "Rapid current dynamic flood risk",
        "18 passengers immobilized inside compromised vehicle hull",
        "Water level rising within passenger cabin",
      ],
      model_version: "flood-nlp-rules-v1.2",
      is_human_verified: true,
      created_at: new Date(Date.now() - 54 * 60 * 1000).toISOString(),
    };
    report3.classification = class3;
    this.reports.set(report3.id, report3);
    this.classifications.set(class3.id, class3);
  }
}

// Global Singleton Memory Store
export const memoryStore = new MemoryStore();

// Optional PostgreSQL Pool if DATABASE_URL is configured
export let pgPool: Pool | null = null;

if (ENV.DATABASE_URL) {
  try {
    pgPool = new Pool({
      connectionString: ENV.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
    });
    pgPool.on("error", (err) => {
      console.warn("PostgreSQL Pool Warning:", err.message);
    });
  } catch (error) {
    console.warn("PostgreSQL initialization skipped, running in in-memory mode.");
  }
}
