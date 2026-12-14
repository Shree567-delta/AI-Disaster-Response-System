-- ==============================================================================
-- AI-POWERED DISASTER RESPONSE & RESOURCE ALLOCATION SYSTEM
-- Realistic Demonstration Seed Data (Bengaluru Flood Scenario)
-- Passwords are hashed with bcrypt (cost 12): password is "Emergency@2026"
-- ==============================================================================

-- 1. ROLES
INSERT INTO roles (id, name, description) VALUES
(1, 'citizen', 'Citizen reporting emergencies and tracking status'),
(2, 'authority', 'Disaster Management Authority verifying AI triage and approving resources'),
(3, 'rescue_team', 'Field rescue squad handling dispatched missions'),
(4, 'admin', 'System administrator with full operational access')
ON CONFLICT (id) DO NOTHING;

-- 2. USERS (Hashed password for "Emergency@2026": $2b$12$e8x5a3C6fV9/hQ1.kSg6eOQfD2Q9E2sE.YnC4Hj4aJ0W3Z.Pj8kS.)
INSERT INTO users (id, email, password_hash, full_name, phone, role_id, is_active) VALUES
('11111111-1111-1111-1111-111111111111', 'admin@disasterresponse.gov.in', '$2b$12$e8x5a3C6fV9/hQ1.kSg6eOQfD2Q9E2sE.YnC4Hj4aJ0W3Z.Pj8kS.', 'Commander Rajesh Sharma', '+91 98800 12345', 4, true),
('22222222-2222-2222-2222-222222222222', 'officer.anita@disasterresponse.gov.in', '$2b$12$e8x5a3C6fV9/hQ1.kSg6eOQfD2Q9E2sE.YnC4Hj4aJ0W3Z.Pj8kS.', 'Dr. Anita Roy (NDRF Triage Officer)', '+91 98800 23456', 2, true),
('33333333-3333-3333-3333-333333333333', 'team.bravo@disasterresponse.gov.in', '$2b$12$e8x5a3C6fV9/hQ1.kSg6eOQfD2Q9E2sE.YnC4Hj4aJ0W3Z.Pj8kS.', 'Capt. Vikram Singh (Bravo Squad)', '+91 98800 34567', 3, true),
('44444444-4444-4444-4444-444444444444', 'citizen.priya@outlook.com', '$2b$12$e8x5a3C6fV9/hQ1.kSg6eOQfD2Q9E2sE.YnC4Hj4aJ0W3Z.Pj8kS.', 'Priya Venkatesh', '+91 98450 78901', 1, true)
ON CONFLICT (id) DO NOTHING;

-- 3. DISASTER INCIDENT
INSERT INTO disaster_incidents (id, title, disaster_type, severity, status, incident_commander_id, notes) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Bengaluru South & East Urban Flash Floods', 'flood', 'critical', 'active', '11111111-1111-1111-1111-111111111111', 'Continuous 145mm precipitation caused lake breaches in Bellandur and Varthur basin.')
ON CONFLICT (id) DO NOTHING;

-- 4. EMERGENCY REPORTS
INSERT INTO emergency_reports (id, citizen_id, reporter_name, reporter_contact, title, description, disaster_type, location_name, latitude, longitude, affected_count, severity, status, incident_id) VALUES
('b1111111-0000-0000-0000-000000000001', '44444444-4444-4444-4444-444444444444', 'Priya Venkatesh', '+91 98450 78901', '5 People Trapped in Inundated Residence with Injured Elder', 'There are five people trapped inside a flooded ground floor home near Bellandur lake. One elderly person has sustained a severe leg fracture and requires urgent evacuation and medical stabilization.', 'flood', 'Bellandur Lake Road, Ward 150, Bengaluru', 12.9352, 77.6772, 5, 'critical', 'ai_analyzed', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),

('b1111111-0000-0000-0000-000000000002', NULL, 'Mohan Kumar (Resident Assoc)', '+91 97400 55432', '35 Residents Stranded on Rooftop Requiring Food and Water', 'Water level has reached 6 feet on the road. 35 residents including 8 children are sheltering on terrace. Drinking water supplies have run out and food is urgently required.', 'flood', 'Rainbow Drive Layout, Sarjapur Road, Bengaluru', 12.9128, 77.6833, 35, 'high', 'verified', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),

('b1111111-0000-0000-0000-000000000003', NULL, 'Traffic Warden Somesh', '+91 94480 11223', 'Major Arterial Road Submerged with Stalled Evacuation Bus', 'Koramangala 80 Feet Road junction is completely submerged under 4 feet of fast flowing floodwater. A private bus carrying 18 passengers is stalled.', 'flood', '80 Feet Road, 4th Block Koramangala, Bengaluru', 12.9340, 77.6280, 18, 'critical', 'assigned', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),

('b1111111-0000-0000-0000-000000000004', NULL, 'Kavitha R', '+91 99000 88776', 'Senior Citizen Center Power Failure and Medical Needs', 'Care home with 12 elderly residents has lost electrical power. Medical oxygen concentrators running on diminishing battery reserves.', 'flood', 'HSR Layout Sector 6, Bengaluru', 12.9110, 77.6389, 12, 'high', 'ai_analyzed', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),

('b1111111-0000-0000-0000-000000000005', NULL, 'Deepak Shenoy', '+91 98200 44332', 'Tree Fall and Power Cable Submersion', 'Large rain tree fallen across access street with live transformer submerged in water. No immediate casualties but area access cut off.', 'flood', 'Indiranagar 100 Feet Road, Bengaluru', 12.9719, 77.6412, 0, 'medium', 'pending', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')
ON CONFLICT (id) DO NOTHING;

-- 5. EMERGENCY CLASSIFICATIONS (AI Analysis Ground Truth)
INSERT INTO emergency_classifications (id, report_id, category, suggested_priority, confidence_score, extracted_people_count, has_injuries, has_trapped, requires_medical, requires_rescue_team, requires_boat, requires_food_water, explanation_factors, model_version, is_human_verified) VALUES
('c1111111-0000-0000-0000-000000000001', 'b1111111-0000-0000-0000-000000000001', 'Flood rescue & Emergency Medical', 'Critical', 0.9420, 5, true, true, true, true, true, false, '["Direct threat to human life detected", "Trapped individuals confirmed (5 count)", "Severe medical injury reported (fracture)", "Submerged ground level requires inflatable boat access"]', 'flood-nlp-rules-v1.2', false),

('c1111111-0000-0000-0000-000000000002', 'b1111111-0000-0000-0000-000000000002', 'Evacuation & Relief Supplies', 'High', 0.8850, 35, false, true, false, true, true, true, '["High density population stranded (35 count)", "Vulnerable occupants reported (8 children)", "Food and potable water depletion", "Rooftop access safe from immediate submersion"]', 'flood-nlp-rules-v1.2', true),

('c1111111-0000-0000-0000-000000000003', 'b1111111-0000-0000-0000-000000000003', 'Fast-Water Vehicle Rescue', 'Critical', 0.9610, 18, false, true, false, true, true, false, '["Fast-flowing flood current risk", "18 transit passengers immobilized", "Rapid water level increase on vehicle hull"]', 'flood-nlp-rules-v1.2', true)
ON CONFLICT (id) DO NOTHING;

-- 6. RESCUE TEAMS
INSERT INTO rescue_teams (id, name, base_location_name, latitude, longitude, capacity, capabilities, vehicle_type, availability_status, contact_phone) VALUES
('t1111111-0000-0000-0000-000000000001', 'NDRF Alpha Rapid Response Unit', 'Ulsoor Lake Fire & Rescue Station', 12.9818, 77.6186, 25, '{"water_rescue", "medical", "diver_search"}', 'boat', 'available', '+91 94480 88001'),
('t1111111-0000-0000-0000-000000000002', 'SDRF Bravo Inundation Rescue Team', 'Agara Lake Disaster Outpost', 12.9238, 77.6534, 15, '{"water_rescue", "evacuation"}', 'boat', 'assigned', '+91 94480 88002'),
('t1111111-0000-0000-0000-000000000003', 'Civil Defense Medical Evac Delta', 'St. Johns Medical Hub', 12.9344, 77.6190, 10, '{"paramedic", "trauma_stabilization"}', 'ambulance', 'available', '+91 94480 88003'),
('t1111111-0000-0000-0000-000000000004', 'State Police Heavy Clearance Unit', 'Silk Board Traffic Base', 12.9177, 77.6238, 8, '{"road_clearance", "heavy_lifting"}', 'truck', 'available', '+91 94480 88004')
ON CONFLICT (id) DO NOTHING;

-- 7. MASTER RESOURCES CATALOG
INSERT INTO resources (id, name, category, unit, total_quantity, available_quantity, storage_location_name, latitude, longitude) VALUES
('r1111111-0000-0000-0000-000000000001', 'Inflatable Motorized Rescue Boats (Zodiac 8-man)', 'vehicle', 'units', 14, 9, 'Ulsoor Aquatic Depot', 12.9818, 77.6186),
('r1111111-0000-0000-0000-000000000002', 'Packaged Drinking Water Cartons (20L Jerrycans)', 'water', 'units', 1500, 1140, 'Koramangala Central Relief Warehouse', 12.9350, 77.6240),
('r1111111-0000-0000-0000-000000000003', 'Emergency High-Calorie Ready-to-Eat Ration Kits', 'food', 'kits', 2000, 1680, 'Koramangala Central Relief Warehouse', 12.9350, 77.6240),
('r1111111-0000-0000-0000-000000000004', 'Field Paramedic Trauma & Fracture Splint Kits', 'medical', 'kits', 120, 84, 'St. Johns Medical Depot', 12.9344, 77.6190),
('r1111111-0000-0000-0000-000000000005', 'High-Output Submersible Drainage Pumps', 'equipment', 'units', 30, 22, 'BBMP South Engineering Yard', 12.9250, 77.6100),
('r1111111-0000-0000-0000-000000000006', 'High-Buoyancy Adult & Child Life Vests', 'equipment', 'units', 500, 390, 'Agara Lake Post', 12.9238, 77.6534)
ON CONFLICT (id) DO NOTHING;

-- 8. SHELTERS
INSERT INTO shelters (id, name, address, latitude, longitude, total_capacity, current_occupancy, has_medical_facility, has_power, has_clean_water, contact_phone) VALUES
('s1111111-0000-0000-0000-000000000001', 'Koramangala Indoor Community Relief Center', '80 Feet Road, 4th Block Koramangala', 12.9360, 77.6260, 300, 142, true, true, true, '+91 80 2553 0001'),
('s1111111-0000-0000-0000-000000000002', 'Bellandur Government High School Shelter', 'Bellandur Main Road, Near Lake', 12.9380, 77.6710, 200, 178, false, true, true, '+91 80 2553 0002'),
('s1111111-0000-0000-0000-000000000003', 'HSR Layout Sector 2 Stadium Pavilion', 'Sector 2, HSR Layout', 12.9090, 77.6470, 450, 210, true, true, true, '+91 80 2553 0003')
ON CONFLICT (id) DO NOTHING;

-- 9. HOSPITALS
INSERT INTO hospitals (id, name, address, latitude, longitude, total_beds, available_beds, icu_capacity, has_emergency_dept, contact_phone) VALUES
('h1111111-0000-0000-0000-000000000001', 'St. Johns Medical College & Hospital', 'Sarjapur Main Road, Koramangala', 12.9344, 77.6190, 850, 124, 60, true, '+91 80 2206 5000'),
('h1111111-0000-0000-0000-000000000002', 'Manipal Hospital Sarjapur Road', 'Ambalipura, Sarjapur Road', 12.9200, 77.6690, 250, 48, 25, true, '+91 80 2502 4444'),
('h1111111-0000-0000-0000-000000000003', 'Sakra World Hospital', 'Devarabeesanahalli, Outer Ring Rd', 12.9310, 77.6910, 300, 62, 35, true, '+91 80 4969 4969')
ON CONFLICT (id) DO NOTHING;
