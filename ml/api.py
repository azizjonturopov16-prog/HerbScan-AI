import json
from pathlib import Path
from typing import Dict, List, Optional
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, validator

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "random_forest_model.joblib"
METADATA_PATH = BASE_DIR / "model_metadata.json"

PLANT_LABELS: Dict[str, Dict[str, str]] = {
    "matricaria-chamomilla": {
        "uzbek_name": "Dorixona moychechagi",
        "latin_name": "Matricaria chamomilla L.",
    },
    "mentha-piperita": {
        "uzbek_name": "Qalampir yalpiz",
        "latin_name": "Mentha × piperita L.",
    },
    "hypericum-perforatum": {
        "uzbek_name": "Teshik dalachoy",
        "latin_name": "Hypericum perforatum L.",
    },
    "calendula-officinalis": {
        "uzbek_name": "Dorixona tirnoqguli",
        "latin_name": "Calendula officinalis L.",
    },
    "lavandula-angustifolia": {
        "uzbek_name": "Tor bargli lavanda",
        "latin_name": "Lavandula angustifolia Mill.",
    },
    "melissa-officinalis": {
        "uzbek_name": "Limon o‘t (Melissa)",
        "latin_name": "Melissa officinalis L.",
    },
    "rosa-canina": {
        "uzbek_name": "Itburun na’matak",
        "latin_name": "Rosa canina L.",
    },
    "valeriana-officinalis": {
        "uzbek_name": "Dorixona valerianasi",
        "latin_name": "Valeriana officinalis L.",
    },
}

FEATURE_COLUMNS = [
    "barg_shakli",
    "barg_cheti",
    "barg_rangi",
    "gul_rangi",
    "gul_shakli",
    "osimlik_boyi",
    "barg_joylashuvi",
    "poya_xususiyatlari",
]

ALLOWED_FEATURE_VALUES: Dict[str, set] = {
    "barg_shakli": {
        "patsimon_ipcha",
        "tuxumsimon_chozinchoq",
        "oval_mayda",
        "teskari_tuxumsimon",
        "tor_chiziqsimon",
        "yuraksimon_tuxumsimon",
        "toq_patsimon_murakkab",
        "toq_patsimon_qirqilgan",
        "aniqlanmadi",
    },
    "barg_cheti": {
        "chuqur_qirqilgan",
        "otkir_tishli",
        "tekis",
        "kungurali_tishli",
        "biroz_qayrilgan",
        "aniqlanmadi",
    },
    "barg_rangi": {
        "och_yashil",
        "toq_yashil",
        "kumushrang_yashil",
        "yashil",
        "aniqlanmadi",
    },
    "gul_rangi": {
        "oq_sariq_markazli",
        "och_binafsha",
        "yorqin_sariq",
        "toq_sariq_oltin",
        "binafsha",
        "oq_och_sariq",
        "pushti_oq",
        "och_pushti",
        "gul_yoq",
        "aniqlanmadi",
    },
    "gul_shakli": {
        "savatcha_romashka",
        "boshoqsimon_toplam",
        "besh_yaproqli_yulduz",
        "yirik_kop_qatorli_savatcha",
        "halqasimon_boshoq",
        "qoltiq_toplam",
        "besh_yaproqli_yakka",
        "qalqonsimon_soyabon",
        "aniqlanmadi",
    },
    "osimlik_boyi": {
        "past_15_40_sm",
        "orta_30_80_sm",
        "baland_60_150_sm",
        "buta_150_300_sm",
        "aniqlanmadi",
    },
    "barg_joylashuvi": {
        "navbatma_navbat",
        "qarama_qarshi",
        "aniqlanmadi",
    },
    "poya_xususiyatlari": {
        "silliq_shoxlangan",
        "tort_qirrali",
        "ikki_qovurgali_silindr",
        "tukli_yopishqoq",
        "yogochlashgan_buta",
        "tikanli_buta",
        "ichi_bosh_egatli",
        "aniqlanmadi",
    },
}

if not MODEL_PATH.exists() or not METADATA_PATH.exists():
    raise RuntimeError("Random Forest model artifacts missing. Run ml/train_model.py first.")

MODEL_PIPELINE = joblib.load(MODEL_PATH)
MODEL_METADATA = json.loads(METADATA_PATH.read_text(encoding="utf-8"))

app = FastAPI(title="HerbScan Random Forest API", version="1.0.0")


class BotanicalFeaturesRequest(BaseModel):
    barg_shakli: str = Field(default="aniqlanmadi")
    barg_cheti: str = Field(default="aniqlanmadi")
    barg_rangi: str = Field(default="aniqlanmadi")
    gul_rangi: str = Field(default="aniqlanmadi")
    gul_shakli: str = Field(default="aniqlanmadi")
    osimlik_boyi: str = Field(default="aniqlanmadi")
    barg_joylashuvi: str = Field(default="aniqlanmadi")
    poya_xususiyatlari: str = Field(default="aniqlanmadi")

    @validator("*", pre=True)
    def normalize_value(cls, v):
        if v is None:
            return "aniqlanmadi"
        if not isinstance(v, str):
            raise ValueError("Xususiyat qiymati matn ko‘rinishida bo‘lishi kerak")
        cleaned = v.strip().lower()
        return cleaned if cleaned else "aniqlanmadi"


class ClassProbability(BaseModel):
    id: str
    uzbek_name: str
    latin_name: str
    probability: float


class PredictedClass(BaseModel):
    id: str
    uzbek_name: str
    latin_name: str


class PredictionResponse(BaseModel):
    predicted_class: Optional[PredictedClass]
    probabilities: List[ClassProbability]
    top_probability: float
    probability_margin: float
    known_feature_count: int
    insufficient_input: bool
    warning: Optional[str]
    model_info: dict


@app.get("/health")
def health():
    return {"ok": True, "model_loaded": MODEL_PIPELINE is not None}


@app.get("/model-info")
def get_model_info():
    return {
        "model_info": MODEL_METADATA,
        "class_labels": PLANT_LABELS,
    }


@app.post("/predict", response_model=PredictionResponse)
def predict_plant(payload: BotanicalFeaturesRequest):
    raw_dict = payload.dict()
    sanitized: Dict[str, str] = {}
    known_count = 0

    for col in FEATURE_COLUMNS:
        val = raw_dict.get(col, "aniqlanmadi")
        if val not in ALLOWED_FEATURE_VALUES[col]:
            # Treat unrecognized categories safely as unknown rather than crashing
            val = "aniqlanmadi"
        sanitized[col] = val
        if val not in ("aniqlanmadi", "gul_yoq"):
            known_count += 1

    # Also count gul_rangi='gul_yoq' as an observed trait if flower absent, while still tracking morphological richness
    observed_traits = sum(1 for col in FEATURE_COLUMNS if sanitized[col] != "aniqlanmadi")

    if observed_traits < 4 or known_count < 3:
        return PredictionResponse(
            predicted_class=None,
            probabilities=[],
            top_probability=0.0,
            probability_margin=0.0,
            known_feature_count=observed_traits,
            insufficient_input=True,
            warning=(
                "Random Forest klassifikatori uchun yetarli botanik xususiyatlar aniqlanmadi "
                f"(kamida 4 ta aniq belgi talab etiladi, hozir {observed_traits} ta mavjud)."
            ),
            model_info=MODEL_METADATA,
        )

    df = pd.DataFrame([sanitized], columns=FEATURE_COLUMNS)
    try:
        probs = MODEL_PIPELINE.predict_proba(df)[0]
        classes = [str(c) for c in MODEL_PIPELINE.classes_]
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Model bashoratida xatolik: {exc}") from exc

    ranked = sorted(
        [
            ClassProbability(
                id=cls_id,
                uzbek_name=PLANT_LABELS.get(cls_id, {}).get("uzbek_name", cls_id),
                latin_name=PLANT_LABELS.get(cls_id, {}).get("latin_name", cls_id),
                probability=round(float(prob), 4),
            )
            for cls_id, prob in zip(classes, probs)
        ],
        key=lambda item: item.probability,
        reverse=True,
    )

    top = ranked[0]
    second = ranked[1] if len(ranked) > 1 else None
    margin = round(top.probability - (second.probability if second else 0.0), 4)

    warning_msg: Optional[str] = None
    if top.probability < 0.45 or margin < 0.12:
        warning_msg = (
            "Random Forest modeli natijasida ehtimolliklar bir-biriga yaqin yoki past. "
            "Morfologik belgilar bir nechta turga o‘xshash bo‘lishi mumkin."
        )

    return PredictionResponse(
        predicted_class=PredictedClass(
            id=top.id,
            uzbek_name=top.uzbek_name,
            latin_name=top.latin_name,
        ),
        probabilities=ranked,
        top_probability=top.probability,
        probability_margin=margin,
        known_feature_count=observed_traits,
        insufficient_input=False,
        warning=warning_msg,
        model_info=MODEL_METADATA,
    )
