from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class EmergencyAnalysisRequest(BaseModel):
    title: str = Field(..., description="Emergency incident headline or title")
    description: str = Field(..., description="Full citizen emergency situation description")
    location_name: Optional[str] = Field(None, description="Reported landmark or address")
    affected_count: Optional[int] = Field(1, description="Citizen provided affected count")

class EmergencyAnalysisResponse(BaseModel):
    category: str
    suggested_priority: str  # Critical, High, Medium, Low
    confidence_score: float
    extracted_people_count: int
    has_injuries: bool
    has_trapped: bool
    requires_medical: bool
    requires_rescue_team: bool
    requires_boat: bool
    requires_food_water: bool
    explanation_factors: List[str]
    model_version: str
    is_human_verified: bool = False

class ResourceItemInput(BaseModel):
    id: str
    name: str
    category: str
    available_quantity: int

class RescueTeamInput(BaseModel):
    id: str
    name: str
    latitude: float
    longitude: float
    capacity: int
    capabilities: List[str]
    vehicle_type: str
    availability_status: str

class OptimizationRequest(BaseModel):
    report_id: str
    report_title: str
    latitude: float
    longitude: float
    affected_count: int
    severity: str
    requires_boat: bool
    has_injuries: bool
    requires_food_water: bool
    available_teams: List[RescueTeamInput]
    available_resources: List[ResourceItemInput]

class AllocatedResource(BaseModel):
    resource_id: str
    resource_name: str
    quantity: int = 0

class ShortageAlert(BaseModel):
    category: str
    required: int
    available: int
    deficit: int

class OptimizationResponse(BaseModel):
    recommended_team_id: Optional[str]
    recommended_team_name: Optional[str]
    estimated_distance_km: float
    estimated_travel_minutes: int
    allocated_resources: List[Dict[str, Any]]
    shortages: List[ShortageAlert]
    feasibility_score: int
    reasoning: str

class ModelEvaluationMetrics(BaseModel):
    model_name: str
    dataset_description: str
    sample_count: int
    accuracy: float
    macro_precision: float
    macro_recall: float
    macro_f1: float
    class_metrics: Dict[str, Dict[str, float]]
    confusion_matrix: List[List[int]]
    classes: List[str]
