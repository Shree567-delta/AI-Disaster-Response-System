export type UserRole = "citizen" | "authority" | "rescue_team" | "admin";

export interface User {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export type DisasterType = "flood" | "earthquake" | "fire" | "landslide" | "cyclone" | "other";
export type EmergencySeverity = "critical" | "high" | "medium" | "low";
export type EmergencyStatus = "pending" | "ai_analyzed" | "verified" | "assigned" | "responding" | "resolved";

export interface EmergencyReport {
  id: string;
  citizen_id?: string;
  reporter_name: string;
  reporter_contact?: string;
  title: string;
  description: string;
  disaster_type: DisasterType;
  location_name: string;
  latitude: number;
  longitude: number;
  // New address fields from reverse geocoding
  display_address?: string;
  neighbourhood?: string;
  locality?: string;
  city?: string;
  district?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  geocoding_status?: string;
  affected_count: number;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  incident_id?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
  classification?: EmergencyClassification;
}
  id: string;
  citizen_id?: string;
  reporter_name: string;
  reporter_contact?: string;
  title: string;
  description: string;
  disaster_type: DisasterType;
  location_name: string;
  latitude: number;
  longitude: number;
  affected_count: number;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  incident_id?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
  classification?: EmergencyClassification;
}

export interface EmergencyClassification {
  id: string;
  report_id: string;
  category: string;
  suggested_priority: EmergencySeverity;
  confidence_score: number;
  extracted_people_count: number;
  has_injuries: boolean;
  has_trapped: boolean;
  requires_medical: boolean;
  requires_rescue_team: boolean;
  requires_boat: boolean;
  requires_food_water: boolean;
  explanation_factors: string[];
  model_version: string;
  is_human_verified: boolean;
  verified_by?: string;
  verified_at?: string;
  authority_priority_override?: string;
  created_at: string;
}

export type TeamAvailability = "available" | "assigned" | "en_route" | "on_scene" | "returning";

export interface RescueTeam {
  id: string;
  name: string;
  commander_id?: string;
  base_location_name: string;
  latitude: number;
  longitude: number;
  capacity: number;
  capabilities: string[];
  vehicle_type: "boat" | "truck" | "ambulance" | "helicopter" | "van";
  availability_status: TeamAvailability;
  contact_phone: string;
  created_at: string;
}

export interface ResourceItem {
  id: string;
  name: string;
  category: "water" | "food" | "medical" | "vehicle" | "equipment" | "shelter_kit";
  unit: string;
  total_quantity: number;
  available_quantity: number;
  storage_location_name: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  created_at: string;
}

export interface EmergencyAssignment {
  id: string;
  report_id: string;
  team_id?: string;
  team?: RescueTeam;
  assigned_by?: string;
  approved_by?: string;
  status: "recommended" | "approved" | "rejected" | "en_route" | "on_scene" | "completed";
  ai_recommendation_reason: string;
  estimated_travel_minutes: number;
  estimated_distance_km: number;
  route_is_estimated: boolean;
  mission_notes?: string;
  assigned_at: string;
  approved_at?: string;
  completed_at?: string;
  resources_allocated?: Array<{
    resource_id: string;
    resource_name: string;
    quantity: number;
  }>;
}

export interface Shelter {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  total_capacity: number;
  current_occupancy: number;
  has_medical_facility: boolean;
  has_power: boolean;
  has_clean_water: boolean;
  contact_phone: string;
  is_active: boolean;
  created_at: string;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  total_beds: number;
  available_beds: number;
  icu_capacity: number;
  has_emergency_dept: boolean;
  contact_phone: string;
  is_active: boolean;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  user_id?: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  ip_address?: string;
  user_agent?: string;
  payload_snapshot?: Record<string, unknown>;
  created_at: string;
}
