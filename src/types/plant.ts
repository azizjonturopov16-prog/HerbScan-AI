export type PlantPlateVariant = 'melissa' | 'rosehip' | 'valerian';

export interface MedicinalPlant {
  id: string;
  accessionCode: string;
  uzbekName: string;
  latinName: string;
  family: string;
  partUsed: string;
  imageUrl?: string;
  plateVariant?: PlantPlateVariant;
  shortSummary: string;
  botanicalDescription: string;
  characteristics: string[];
  traditionalUses: string[];
  scientificEvidence: string;
  activeCompounds: string[];
  safetyPrecautions: string[];
  lookalikeWarning: string;
  contraindications: string[];
  featured?: boolean;
}

export type ConfidenceLevel = 'yuqori' | 'o‘rtacha' | 'past' | 'aniqlanmadi';

export interface BotanicalFeatures {
  barg_shakli: string;
  barg_cheti: string;
  barg_rangi: string;
  gul_rangi: string;
  gul_shakli: string;
  osimlik_boyi: string;
  barg_joylashuvi: string;
  poya_xususiyatlari: string;
}

export interface RandomForestProbability {
  id: string;
  uzbek_name: string;
  latin_name: string;
  probability: number;
}

export interface RandomForestModelInfo {
  algorithm: string;
  n_estimators: number;
  max_depth: number;
  dataset_rows: number;
  train_rows: number;
  test_rows: number;
  feature_count: number;
  encoded_feature_count: number;
  features: string[];
  classes: string[];
  train_accuracy: number;
  test_accuracy: number;
  cv_accuracy_mean: number;
  cv_accuracy_std: number;
}

export interface RandomForestPrediction {
  predicted_class: {
    id: string;
    uzbek_name: string;
    latin_name: string;
  } | null;
  probabilities: RandomForestProbability[];
  top_probability: number;
  probability_margin: number;
  known_feature_count: number;
  insufficient_input: boolean;
  warning: string | null;
  model_info: RandomForestModelInfo;
}

export type ConsensusStatus =
  | 'agreed'
  | 'disagreement'
  | 'low_confidence'
  | 'insufficient_input'
  | 'unidentified'
  | 'ml_unavailable';

export interface PlantIdentificationResult {
  identified: boolean;
  uzbekName: string;
  latinName: string | null;
  family: string | null;
  matchedCatalogId: string | null;
  confidenceLevel: ConfidenceLevel;
  confidencePercent: number | null;
  uncertaintyReason: string | null;
  botanicalDescription: string;
  characteristics: string[];
  traditionalUses: string[];
  scientificEvidence: string;
  activeCompounds: string[];
  activeCompoundsVerified: boolean;
  safetyPrecautions: string[];
  lookalikeWarning: string;
  contraindications: string[];
  extractedFeatures?: BotanicalFeatures;
  randomForest?: RandomForestPrediction | null;
  consensusStatus?: ConsensusStatus;
  consensusWarning?: string | null;
}
