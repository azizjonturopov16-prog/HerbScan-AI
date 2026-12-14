import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  BotanicalFeatures,
  RandomForestModelInfo,
  RandomForestPrediction,
} from '../src/types/plant.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ExportedTree {
  children_left: number[];
  children_right: number[];
  feature: number[];
  threshold: number[];
  value: number[][];
}

interface ExportedForest {
  features: (keyof BotanicalFeatures)[];
  categories: string[][];
  classes: string[];
  trees: ExportedTree[];
  metadata: RandomForestModelInfo;
}

const PLANT_LABELS: Record<string, { uzbek_name: string; latin_name: string }> = {
  'matricaria-chamomilla': {
    uzbek_name: 'Dorixona moychechagi',
    latin_name: 'Matricaria chamomilla L.',
  },
  'mentha-piperita': {
    uzbek_name: 'Qalampir yalpiz',
    latin_name: 'Mentha × piperita L.',
  },
  'hypericum-perforatum': {
    uzbek_name: 'Teshik dalachoy',
    latin_name: 'Hypericum perforatum L.',
  },
  'calendula-officinalis': {
    uzbek_name: 'Dorixona tirnoqguli',
    latin_name: 'Calendula officinalis L.',
  },
  'lavandula-angustifolia': {
    uzbek_name: 'Tor bargli lavanda',
    latin_name: 'Lavandula angustifolia Mill.',
  },
  'melissa-officinalis': {
    uzbek_name: 'Limon o‘t (Melissa)',
    latin_name: 'Melissa officinalis L.',
  },
  'rosa-canina': {
    uzbek_name: 'Itburun na’matak',
    latin_name: 'Rosa canina L.',
  },
  'valeriana-officinalis': {
    uzbek_name: 'Dorixona valerianasi',
    latin_name: 'Valeriana officinalis L.',
  },
};

let cachedForest: ExportedForest | null = null;

function loadExportedForest(): ExportedForest | null {
  if (cachedForest) {
    return cachedForest;
  }
  const treesPath = path.join(__dirname, 'random_forest_trees.json');
  if (!fs.existsSync(treesPath)) {
    return null;
  }
  cachedForest = JSON.parse(fs.readFileSync(treesPath, 'utf-8')) as ExportedForest;
  return cachedForest;
}

export function getExportedModelInfo(): {
  model_info: RandomForestModelInfo;
  class_labels: Record<string, { uzbek_name: string; latin_name: string }>;
} | null {
  const forest = loadExportedForest();
  if (!forest) {
    return null;
  }
  return {
    model_info: forest.metadata,
    class_labels: PLANT_LABELS,
  };
}

export function predictWithExportedForest(
  features: BotanicalFeatures
): RandomForestPrediction | null {
  const forest = loadExportedForest();
  if (!forest) {
    return null;
  }

  let knownCount = 0;
  let observedTraits = 0;
  const encodedVector: number[] = [];

  for (let colIdx = 0; colIdx < forest.features.length; colIdx++) {
    const key = forest.features[colIdx];
    const rawVal = (features[key] || 'aniqlanmadi').trim().toLowerCase();
    const cats = forest.categories[colIdx];
    const isAllowed = cats.includes(rawVal);
    const val = isAllowed ? rawVal : 'aniqlanmadi';

    if (val !== 'aniqlanmadi') {
      observedTraits++;
      if (val !== 'gul_yoq') {
        knownCount++;
      }
    }

    for (const cat of cats) {
      encodedVector.push(cat === val ? 1 : 0);
    }
  }

  if (observedTraits < 4 || knownCount < 3) {
    return {
      predicted_class: null,
      probabilities: [],
      top_probability: 0,
      probability_margin: 0,
      known_feature_count: observedTraits,
      insufficient_input: true,
      warning: `Random Forest klassifikatori uchun yetarli botanik xususiyatlar aniqlanmadi (kamida 4 ta aniq belgi talab etiladi, hozir ${observedTraits} ta mavjud).`,
      model_info: forest.metadata,
    };
  }

  const numClasses = forest.classes.length;
  const sumProbs = new Array<number>(numClasses).fill(0);

  for (const tree of forest.trees) {
    let node = 0;
    while (tree.children_left[node] !== -1 && tree.children_right[node] !== -1) {
      const featIdx = tree.feature[node];
      const thresh = tree.threshold[node];
      const val = encodedVector[featIdx] ?? 0;
      node = val <= thresh ? tree.children_left[node] : tree.children_right[node];
    }
    const leafProbs = tree.value[node];
    for (let c = 0; c < numClasses; c++) {
      sumProbs[c] += leafProbs[c] ?? 0;
    }
  }

  const numTrees = forest.trees.length || 1;
  const ranked = forest.classes
    .map((clsId, idx) => {
      const labels = PLANT_LABELS[clsId] ?? { uzbek_name: clsId, latin_name: clsId };
      return {
        id: clsId,
        uzbek_name: labels.uzbek_name,
        latin_name: labels.latin_name,
        probability: Math.round((sumProbs[idx] / numTrees) * 10000) / 10000,
      };
    })
    .sort((a, b) => b.probability - a.probability);

  const top = ranked[0];
  const second = ranked[1];
  const margin = Math.round((top.probability - (second?.probability ?? 0)) * 10000) / 10000;

  let warning: string | null = null;
  if (top.probability < 0.45 || margin < 0.12) {
    warning =
      'Random Forest modeli natijasida ehtimolliklar bir-biriga yaqin yoki past. Morfologik belgilar bir nechta turga o‘xshash bo‘lishi mumkin.';
  }

  return {
    predicted_class: {
      id: top.id,
      uzbek_name: top.uzbek_name,
      latin_name: top.latin_name,
    },
    probabilities: ranked,
    top_probability: top.probability,
    probability_margin: margin,
    known_feature_count: observedTraits,
    insufficient_input: false,
    warning,
    model_info: forest.metadata,
  };
}
