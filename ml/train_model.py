import json
from pathlib import Path
import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "medicinal_plants_dataset.csv"
MODEL_PATH = BASE_DIR / "random_forest_model.joblib"
METADATA_PATH = BASE_DIR / "model_metadata.json"
TREES_PATH = BASE_DIR / "random_forest_trees.json"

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
TARGET_COLUMN = "plant_id"


def export_forest_json(pipeline: Pipeline, metadata: dict) -> dict:
    encoder: OneHotEncoder = pipeline.named_steps["preprocessor"].named_transformers_["cat"]
    rf: RandomForestClassifier = pipeline.named_steps["classifier"]

    categories = [[str(v) for v in cats] for cats in encoder.categories_]
    trees = []
    for estimator in rf.estimators_:
        t = estimator.tree_
        # Convert leaf/node class counts to normalized probability vectors for exact predict_proba parity
        values = []
        for node_val in t.value:
            counts = [float(x) for x in node_val[0]]
            total = sum(counts)
            probs = [round(c / total, 8) if total > 0 else 0.0 for c in counts]
            values.append(probs)

        trees.append(
            {
                "children_left": [int(x) for x in t.children_left],
                "children_right": [int(x) for x in t.children_right],
                "feature": [int(x) for x in t.feature],
                "threshold": [round(float(x), 6) for x in t.threshold],
                "value": values,
            }
        )

    return {
        "features": FEATURE_COLUMNS,
        "categories": categories,
        "classes": [str(c) for c in rf.classes_],
        "trees": trees,
        "metadata": metadata,
    }


def train_and_save() -> dict:
    df = pd.read_csv(DATASET_PATH)

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, stratify=y, random_state=42
    )

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "cat",
                OneHotEncoder(handle_unknown="ignore", sparse_output=False),
                FEATURE_COLUMNS,
            )
        ]
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            (
                "classifier",
                RandomForestClassifier(
                    n_estimators=200,
                    max_depth=12,
                    min_samples_leaf=1,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )

    pipeline.fit(X_train, y_train)
    train_preds = pipeline.predict(X_train)
    test_preds = pipeline.predict(X_test)
    train_accuracy = float(accuracy_score(y_train, train_preds))
    test_accuracy = float(accuracy_score(y_test, test_preds))

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(pipeline, X, y, cv=cv, scoring="accuracy")

    final_pipeline = Pipeline(
        steps=[
            (
                "preprocessor",
                ColumnTransformer(
                    transformers=[
                        (
                            "cat",
                            OneHotEncoder(handle_unknown="ignore", sparse_output=False),
                            FEATURE_COLUMNS,
                        )
                    ]
                ),
            ),
            (
                "classifier",
                RandomForestClassifier(
                    n_estimators=200,
                    max_depth=12,
                    min_samples_leaf=1,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )
    final_pipeline.fit(X, y)

    encoder: OneHotEncoder = final_pipeline.named_steps["preprocessor"].named_transformers_["cat"]
    encoded_feature_count = int(sum(len(cats) for cats in encoder.categories_))

    metadata = {
        "algorithm": "RandomForestClassifier (scikit-learn)",
        "n_estimators": 200,
        "max_depth": 12,
        "dataset_rows": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "feature_count": len(FEATURE_COLUMNS),
        "encoded_feature_count": encoded_feature_count,
        "features": FEATURE_COLUMNS,
        "classes": [str(c) for c in final_pipeline.classes_],
        "train_accuracy": round(train_accuracy, 4),
        "test_accuracy": round(test_accuracy, 4),
        "cv_accuracy_mean": round(float(cv_scores.mean()), 4),
        "cv_accuracy_std": round(float(cv_scores.std()), 4),
    }

    joblib.dump(final_pipeline, MODEL_PATH)
    METADATA_PATH.write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")

    forest_payload = export_forest_json(final_pipeline, metadata)
    TREES_PATH.write_text(json.dumps(forest_payload, ensure_ascii=False), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    info = train_and_save()
    print(json.dumps(info, ensure_ascii=False, indent=2))
