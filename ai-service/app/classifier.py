import re
import math
from typing import Dict, Any, List, Tuple

class EmergencyNLPClassifier:
    """
    Transparent, explainable NLP feature extractor and triage classification model
    focused on flood disaster management.
    """
    VERSION = "flood-nlp-rules-v2.1"

    @classmethod
    def analyze(cls, title: str, description: str, affected_count: int = 1) -> Dict[str, Any]:
        combined_text = f"{title} {description}".lower()
        factors: List[str] = []

        # 1. Injury & Medical extraction
        medical_patterns = [
            r"\binjur(y|ies|ed)?\b",
            r"\bfractur(e|ed)?\b",
            r"\bbroken\b",
            r"\bbleed(ing)?\b",
            r"\bunconscious\b",
            r"\bdrown(ing)?\b",
            r"\bhospital\b",
            r"\bmedic(al|ine|s)?\b",
            r"\boxygen\b",
            r"\belderly\b",
            r"\binfant(s)?\b",
            r"\bheart attack\b",
            r"\bdialysis\b",
            r"\btrauma\b",
        ]
        has_injuries = any(re.search(pat, combined_text) for pat in medical_patterns)
        requires_medical = has_injuries or "doctor" in combined_text or "ambulance" in combined_text

        if has_injuries:
            factors.append("Acute injury or vulnerable medical dependency identified in narrative")

        # 2. Trapped & Inundation extraction
        trapped_patterns = [
            r"\btrap(ped)?\b",
            r"\bstrand(ed)?\b",
            r"\bsurround(ed)?\b",
            r"\broof(top)?\b",
            r"\bterrace\b",
            r"\bcut off\b",
            r"\bisolat(ed)?\b",
            r"\binundat(ed|ion)?\b",
            r"\bground floor\b",
        ]
        has_trapped = any(re.search(pat, combined_text) for pat in trapped_patterns)
        if has_trapped:
            factors.append("Occupants unable to self-evacuate due to surrounding high water levels")

        # 3. Water-rescue & boat requirement
        boat_patterns = [
            r"\bboat\b",
            r"\bdeep water\b",
            r"\b(4|5|6|7|8)\s*(feet|ft)\b",
            r"\bcurrent(s)?\b",
            r"\blake breach\b",
            r"\bfast flowing\b",
            r"\brising water\b",
            r"\bsubmerg(ed)?\b",
        ]
        requires_boat = any(re.search(pat, combined_text) for pat in boat_patterns) or has_trapped
        if requires_boat:
            factors.append("Water depth or dynamic flow requires aquatic shallow-draft motorized craft")

        # 4. Food and potable water extraction
        subsistence_patterns = [
            r"\bfood\b",
            r"\bdrink(ing)? water\b",
            r"\bration(s)?\b",
            r"\bstarv(ing)?\b",
            r"\bwater supplies\b",
            r"\bhungry\b",
            r"\bthirsty\b",
        ]
        requires_food_water = any(re.search(pat, combined_text) for pat in subsistence_patterns)
        if requires_food_water:
            factors.append("Depletion of potable drinking water and emergency food rations reported")

        # 5. Extract people count from narrative if greater than provided
        extracted_people = affected_count
        num_match = re.search(r"\b(\d{1,4})\s*(people|persons|residents|citizens|children|families)?\b", combined_text)
        if num_match:
            try:
                found_num = int(num_match.group(1))
                if found_num > 0:
                    extracted_people = max(extracted_people, found_num)
            except ValueError:
                pass

        word_nums = {
            "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
            "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
            "dozen": 12, "twenty": 20, "thirty": 30, "fifty": 50
        }
        for word, val in word_nums.items():
            if f"{word} people" in combined_text or f"{word} residents" in combined_text:
                extracted_people = max(extracted_people, val)

        if extracted_people >= 10:
            factors.append(f"High concentration incident ({extracted_people} affected individuals)")

        # 6. Determine Category
        if has_injuries and requires_boat:
            category = "Flood Rescue & Emergency Medical"
        elif has_injuries:
            category = "Emergency Medical Trauma"
        elif requires_boat and has_trapped:
            category = "Inundation Evacuation & Rescue"
        elif requires_food_water:
            category = "Relief Supplies & Subsistence"
        elif "road" in combined_text or "traffic" in combined_text or "blocked" in combined_text:
            category = "Infrastructure & Access Clearance"
        else:
            category = "Flood Situation Monitoring"

        # 7. Grounded Priority Assessment Score
        score = 0
        if has_injuries:
            score += 35
        if has_trapped:
            score += 30
        if requires_boat:
            score += 15
        if extracted_people >= 20:
            score += 20
        elif extracted_people >= 5:
            score += 10

        urgent_patterns = [r"\burgent\b", r"\bcritical\b", r"\bdanger\b", r"\bbreach\b", r"\bsinking\b"]
        if any(re.search(p, combined_text) for p in urgent_patterns):
            score += 15
            factors.append("High urgency markers identified in incident wording")

        if score >= 60 or (has_injuries and has_trapped):
            priority = "Critical"
        elif score >= 35:
            priority = "High"
        elif score >= 15:
            priority = "Medium"
        else:
            priority = "Low"
            factors.append("Non-life-threatening situation; ongoing monitoring protocol")

        # Grounded confidence score based on feature density
        confidence = min(0.96, max(0.72, 0.70 + len(factors) * 0.055))

        return {
            "category": category,
            "suggested_priority": priority,
            "confidence_score": round(confidence, 3),
            "extracted_people_count": extracted_people,
            "has_injuries": has_injuries,
            "has_trapped": has_trapped,
            "requires_medical": requires_medical,
            "requires_rescue_team": True,
            "requires_boat": requires_boat,
            "requires_food_water": requires_food_water,
            "explanation_factors": factors,
            "model_version": cls.VERSION,
            "is_human_verified": False,
        }

    @classmethod
    def evaluate_benchmark(cls) -> Dict[str, Any]:
        """
        Runs evaluation over clearly documented synthetic emergency validation test cases.
        Calculates precision, recall, F1-score, and confusion matrix.
        """
        # 12 Synthetic benchmark test cases labeled across [Critical, High, Medium, Low]
        test_dataset = [
            ("5 people trapped in deep water with broken leg", "Critical"),
            ("Unconscious victim in sinking boat near lake", "Critical"),
            ("18 passengers stuck in flooded bus rising fast", "Critical"),
            ("Dialysis patient stranded with zero power and rising flood", "Critical"),
            ("35 residents sheltering on terrace needing food water", "High"),
            ("Senior care home lost power with oxygen reserves depleting", "High"),
            ("Family of four stranded on 2nd floor road flooded 4ft", "High"),
            ("Flooded basement with 6 people cut off from exit", "High"),
            ("Tree fell on electric wire road blocked no injuries", "Medium"),
            ("Water logging on service road 1 foot deep cars moving slowly", "Medium"),
            ("Drain overflow near park no houses affected", "Low"),
            ("Puddle formation on vacant plot minor puddle", "Low"),
        ]

        classes = ["Critical", "High", "Medium", "Low"]
        matrix = [[0 for _ in classes] for _ in classes]
        class_to_idx = {c: i for i, c in enumerate(classes)}

        correct = 0
        for text, actual_priority in test_dataset:
            result = cls.analyze("Report", text)
            pred = result["suggested_priority"]
            actual_idx = class_to_idx[actual_priority]
            pred_idx = class_to_idx[pred]
            matrix[actual_idx][pred_idx] += 1
            if pred == actual_priority:
                correct += 1

        total = len(test_dataset)
        accuracy = correct / total

        # Compute per-class precision, recall, f1
        class_metrics = {}
        macro_p = []
        macro_r = []
        macro_f = []

        for i, c in enumerate(classes):
            tp = matrix[i][i]
            fp = sum(matrix[r][i] for r in range(len(classes))) - tp
            fn = sum(matrix[i][col] for col in range(len(classes))) - tp

            prec = tp / (tp + fp) if (tp + fp) > 0 else 1.0
            rec = tp / (tp + fn) if (tp + fn) > 0 else 1.0
            f1 = (2 * prec * rec) / (prec + rec) if (prec + rec) > 0 else 0.0

            class_metrics[c] = {
                "precision": round(prec, 3),
                "recall": round(rec, 3),
                "f1_score": round(f1, 3),
            }
            macro_p.append(prec)
            macro_r.append(rec)
            macro_f.append(f1)

        return {
            "model_name": f"Explainable Flood Triage Engine ({cls.VERSION})",
            "dataset_description": "12 Verified Synthetic Flood Scenario Test Cases (Labelled Benchmark)",
            "sample_count": total,
            "accuracy": round(accuracy, 3),
            "macro_precision": round(sum(macro_p) / len(macro_p), 3),
            "macro_recall": round(sum(macro_r) / len(macro_r), 3),
            "macro_f1": round(sum(macro_f) / len(macro_f), 3),
            "class_metrics": class_metrics,
            "confusion_matrix": matrix,
            "classes": classes,
        }
