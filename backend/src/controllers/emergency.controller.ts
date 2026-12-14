import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { memoryStore, calculateHaversineDistanceKm } from "../config/database";
import { AIService } from "../services/ai.service";
import { EmergencyReport, EmergencySeverity, EmergencyStatus, DisasterType } from "../types";
import { AuthenticatedRequest } from "../middleware/auth";
import { broadcastSocketEvent } from "../sockets";

export async function createReport(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const {
      title,
      description,
      disaster_type,
      location_name,
      latitude,
      longitude,
      affected_count,
      reporter_name,
      reporter_contact,
      image_url,
    } = req.body;

    if (!title || !description || !location_name || latitude === undefined || longitude === undefined) {
      res.status(400).json({
        success: false,
        error: "Title, description, location_name, latitude, and longitude are required fields.",
      });
      return;
    }

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    const count = parseInt(affected_count || "1", 10);

    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      res.status(400).json({
        success: false,
        error: "Invalid geographic coordinates provided.",
      });
      return;
    }

    // ---- Reverse geocode ----
    // Import lazily to avoid circular dependencies if any
    const { reverseGeocode } = await import('../services/geocoding.service');
    const geocodeResult = await reverseGeocode(lat, lon);

    const newReport: EmergencyReport = {
      id: uuidv4(),
      citizen_id: req.user?.id,
      reporter_name: reporter_name?.trim() || req.user?.full_name || "Anonymous Citizen",
      reporter_contact: reporter_contact?.trim() || req.user?.phone || "Not provided",
      title: title.trim(),
      description: description.trim(),
      disaster_type: (disaster_type as DisasterType) || "flood",
      location_name: location_name.trim(),
      latitude: lat,
      longitude: lon,
      // address fields from geocoding
      display_address: geocodeResult.display_address,
      neighbourhood: geocodeResult.neighbourhood,
      locality: geocodeResult.locality,
      city: geocodeResult.city,
      district: geocodeResult.district,
      state: geocodeResult.state,
      country: geocodeResult.country,
      postal_code: geocodeResult.postal_code,
      geocoding_status: geocodeResult.geocoding_status,
      affected_count: count >= 0 ? count : 1,
      severity: "medium", // placeholder before AI triage
      status: "pending",
      image_url: image_url || undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Run AI Classification & Information Extraction
    const classification = await AIService.analyzeEmergency(newReport);
    newReport.severity = classification.suggested_priority;
    newReport.status = "ai_analyzed";
    // attach classification for convenience
    (newReport as any).classification = classification;

    // Save to Memory Store
    memoryStore.reports.set(newReport.id, newReport);
    memoryStore.classifications.set(classification.id, classification);

    // Broadcast live event via Socket.IO
    broadcastSocketEvent("emergency:new", newReport);

    res.status(201).json({
      success: true,
      data: newReport,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating emergency report";
    res.status(500).json({ success: false, error: message });
  }
}


export function getReports(req: Request, res: Response): void {
  try {
    const { status, severity, disaster_type, search, page = "1", limit = "20" } = req.query;

    let reports = Array.from(memoryStore.reports.values());

    // Attach classification if not already on object
    reports = reports.map((r) => {
      if (!r.classification) {
        for (const c of memoryStore.classifications.values()) {
          if (c.report_id === r.id) {
            r.classification = c;
            break;
          }
        }
      }
      return r;
    });

    // Filtering
    if (status && status !== "All") {
      reports = reports.filter((r) => r.status.toLowerCase() === (status as string).toLowerCase());
    }
    if (severity && severity !== "All") {
      reports = reports.filter((r) => r.severity.toLowerCase() === (severity as string).toLowerCase());
    }
    if (disaster_type && disaster_type !== "All") {
      reports = reports.filter((r) => r.disaster_type.toLowerCase() === (disaster_type as string).toLowerCase());
    }
    if (search) {
      const q = (search as string).toLowerCase();
      reports = reports.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.location_name.toLowerCase().includes(q)
      );
    }

    // Sort by created_at descending (newest first)
    reports.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    const pageNum = Math.max(1, parseInt(page as string, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10)));
    const total = reports.length;
    const paginated = reports.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.status(200).json({
      success: true,
      data: paginated,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching reports";
    res.status(500).json({ success: false, error: message });
  }
}

export function getReportById(req: Request, res: Response): void {
  const { id } = req.params;
  const report = memoryStore.reports.get(id);

  if (!report) {
    res.status(404).json({ success: false, error: "Emergency report not found." });
    return;
  }

  // Find associated classification and assignment
  if (!report.classification) {
    for (const c of memoryStore.classifications.values()) {
      if (c.report_id === report.id) {
        report.classification = c;
        break;
      }
    }
  }

  let assignment;
  for (const a of memoryStore.assignments.values()) {
    if (a.report_id === report.id) {
      assignment = a;
      break;
    }
  }

  res.status(200).json({
    success: true,
    data: {
      ...report,
      assignment,
    },
  });
}

export function updateReportStatus(req: AuthenticatedRequest, res: Response): void {
  const { id } = req.params;
  const { status, severity_override, note } = req.body;

  const report = memoryStore.reports.get(id);
  if (!report) {
    res.status(404).json({ success: false, error: "Report not found." });
    return;
  }

  if (status) {
    report.status = status as EmergencyStatus;
  }
  if (severity_override) {
    report.severity = severity_override as EmergencySeverity;
    if (report.classification) {
      report.classification.authority_priority_override = severity_override;
      report.classification.is_human_verified = true;
      report.classification.verified_by = req.user?.id;
      report.classification.verified_at = new Date().toISOString();
    }
  }

  report.updated_at = new Date().toISOString();

  // Broadcast update
  broadcastSocketEvent("emergency:updated", {
    report,
    changed_by: req.user?.full_name,
    note,
  });

  res.status(200).json({
    success: true,
    data: report,
  });
}

export function getNearbyReports(req: Request, res: Response): void {
  const { lat, lon, radius = "10" } = req.query;
  const centerLat = parseFloat(lat as string);
  const centerLon = parseFloat(lon as string);
  const radiusKm = parseFloat(radius as string);

  if (isNaN(centerLat) || isNaN(centerLon)) {
    res.status(400).json({ success: false, error: "lat and lon query params required" });
    return;
  }

  const nearby = Array.from(memoryStore.reports.values())
    .map((r) => ({
      ...r,
      distanceKm: calculateHaversineDistanceKm(centerLat, centerLon, r.latitude, r.longitude),
    }))
    .filter((r) => r.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  res.status(200).json({
    success: true,
    data: nearby,
  });
}
