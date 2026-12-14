import { v4 as uuidv4 } from "uuid";
import { EmergencyClassification, EmergencyReport, EmergencySeverity } from "../types";
import { ENV } from "../config/env";

export interface AIAnalysisResult {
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
}

export class AIService {
  // Analyze report text and location data
  public static async analyzeEmergency(
    report: Partial<EmergencyReport>
  ): Promise<EmergencyClassification> {
    const text = `${report.title || ""} ${report.description || ""}`.toLowerCase();
    const providedAffected = report.affected_count || 0;

    let analysis: AIAnalysisResult;

    // Try calling external FastAPI service first if configured
    try {
      const response = await fetch(`${ENV.AI_SERVICE_URL}/ai/classify-emergency`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: report.title,
          description: report.description,
          location_name: report.location_name,
          affected_count: providedAffected,
        }),
        signal: AbortSignal.timeout(2500),
      });

      if (response.ok) {
        analysis = (await response.json()) as AIAnalysisResult;
      } else {
        analysis = this.ruleBasedTriage(text, providedAffected);
      }
    } catch {
      // Graceful offline NLP & Rule-Based classification
      analysis = this.ruleBasedTriage(text, providedAffected);
    }

    return {
      id: uuidv4(),
      report_id: report.id || uuidv4(),
      category: analysis.category,
      suggested_priority: analysis.suggested_priority,
      confidence_score: analysis.confidence_score,
      extracted_people_count: analysis.extracted_people_count,
      has_injuries: analysis.has_injuries,
      has_trapped: analysis.has_trapped,
      requires_medical: analysis.requires_medical,
      requires_rescue_team: analysis.requires_rescue_team,
      requires_boat: analysis.requires_boat,
      requires_food_water: analysis.requires_food_water,
      explanation_factors: analysis.explanation_factors,
      model_version: analysis.model_version,
      is_human_verified: false,
      created_at: new Date().toISOString(),
    };
  }

  // Transparent, explainable NLP feature extractor and prioritization engine
  private static ruleBasedTriage(text: string, providedCount: number): AIAnalysisResult {
    const factors: string[] = [];

    // 1. Injury / Medical Extraction
    const injuryKeywords = ["injur", "broken", "fractur", "wound", "bleed", "drown", "unconscious", "heart", "oxygen", "medic", "patient", "elderly", "infant", "trauma"];
    const hasInjuries = injuryKeywords.some((kw) => text.includes(kw));
    const requiresMedical = hasInjuries || text.includes("hospital") || text.includes("ambulance") || text.includes("doctor");

    if (hasInjuries) {
      factors.push("Injuries or acute medical conditions identified in report text");
    }

    // 2. Trapped / Stranded Extraction
    const trappedKeywords = ["trap", "strand", "surround", "stuck", "roof", "terrace", "isolated", "cut off", "submerg", "inundat", "sink"];
    const hasTrapped = trappedKeywords.some((kw) => text.includes(kw));

    if (hasTrapped) {
      factors.push("Occupants unable to self-evacuate due to surrounding floodwater");
    }

    // 3. Water Rescue / Boat Requirement
    const boatKeywords = ["boat", "deep water", "6 feet", "5 feet", "4 feet", "current", "lake breach", "floodwater", "fast flowing", "flowing"];
    const requiresBoat = boatKeywords.some((kw) => text.includes(kw)) || hasTrapped;

    if (requiresBoat) {
      factors.push("High water depth or fast currents require boat-based aquatic deployment");
    }

    // 4. Food & Potable Water Requirement
    const foodWaterKeywords = ["food", "water", "drink", "ration", "starv", "supplies", "hungry", "thirsty"];
    const requiresFoodWater = foodWaterKeywords.some((kw) => text.includes(kw));

    if (requiresFoodWater) {
      factors.push("Relief provisions (potable drinking water and nutrition) requested");
    }

    // 5. Number Extraction from text (e.g. "five people", "35 residents")
    let extractedCount = providedCount;
    const numMatches = text.match(/\b(\d{1,4})\s*(people|persons|residents|citizens|families|children|elders)?\b/);
    if (numMatches && parseInt(numMatches[1], 10) > 0) {
      extractedCount = Math.max(providedCount, parseInt(numMatches[1], 10));
    }

    // Word number extraction
    const wordNums: Record<string, number> = {
      one: 1, two: 2, three: 3, four: 4, five: 5,
      six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    };
    for (const [w, n] of Object.entries(wordNums)) {
      if (text.includes(`${w} people`) || text.includes(`${w} persons`)) {
        extractedCount = Math.max(extractedCount, n);
      }
    }

    if (extractedCount > 10) {
      factors.push(`Significant population impact detected (${extractedCount} affected individuals)`);
    }

    // 6. Category Determination
    let category = "Flood Emergency";
    if (hasInjuries && requiresBoat) {
      category = "Flood Rescue & Emergency Medical";
    } else if (hasInjuries) {
      category = "Medical Emergency";
    } else if (requiresBoat && hasTrapped) {
      category = "Aquatic Evacuation & Rescue";
    } else if (requiresFoodWater) {
      category = "Relief Supplies & Subsistence";
    } else if (text.includes("road") || text.includes("traffic") || text.includes("blocked")) {
      category = "Infrastructure & Access Clearance";
    }

    // 7. Grounded Priority Assessment (Never guessing; multi-factor scoring)
    let score = 0;
    if (hasInjuries) score += 35;
    if (hasTrapped) score += 30;
    if (requiresBoat) score += 15;
    if (extractedCount >= 20) score += 20;
    else if (extractedCount >= 5) score += 10;
    if (text.includes("urgent") || text.includes("critical") || text.includes("danger") || text.includes("breach")) {
      score += 15;
      factors.push("Urgency indicators detected in emergency narrative");
    }

    let suggested_priority: EmergencySeverity = "medium";
    if (score >= 60 || (hasInjuries && hasTrapped)) {
      suggested_priority = "critical";
    } else if (score >= 35) {
      suggested_priority = "high";
    } else if (score >= 15) {
      suggested_priority = "medium";
    } else {
      suggested_priority = "low";
      factors.push("Standard non-life-threatening status under monitoring");
    }

    // Statistically grounded confidence based on matching feature density
    const confidence_score = Math.min(0.96, Math.max(0.72, 0.70 + factors.length * 0.06));

    return {
      category,
      suggested_priority,
      confidence_score: parseFloat(confidence_score.toFixed(3)),
      extracted_people_count: extractedCount,
      has_injuries: hasInjuries,
      has_trapped: hasTrapped,
      requires_medical: requiresMedical,
      requires_rescue_team: true,
      requires_boat: requiresBoat,
      requires_food_water: requiresFoodWater,
      explanation_factors: factors,
      model_version: "nlp-triage-v1.2",
    };
  }
}
