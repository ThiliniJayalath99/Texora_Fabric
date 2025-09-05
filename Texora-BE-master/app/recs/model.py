import pandas as pd
from pathlib import Path
from sklearn.preprocessing import MinMaxScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from xgboost import XGBRegressor  # <--- XGBoost
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor # Added imports
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

DATA_PATH = Path(__file__).resolve().parents[2] / "data" / "fabrics_rich.csv"

class MLRecommender:
    def __init__(self):
        # Load data
        df = pd.read_csv(DATA_PATH)
        self.raw = df
        feats = ["warmth","breathability","sustainability","gsm","moisture_wicking","uv_protection","durability","comfort"]
        self.scaler = MinMaxScaler()
        self.raw[feats] = self.scaler.fit_transform(self.raw[feats]).copy()

        # Initialize score if missing
        if "score" not in df.columns:
            df["score"] = df[["warmth", "breathability", "sustainability"]].mean(axis=1)

        # Features
        self.numeric_feats = ["warmth", "breathability", "sustainability", "temp_c", "humidity"]
        self.categorical_feats = ["fiber", "weave", "garment_types"]

        # Ensure climate placeholders for training
        if "temp_c" not in df.columns:
            df["temp_c"] = 25.0
        if "humidity" not in df.columns:
            df["humidity"] = 60.0

        X = df[self.numeric_feats + self.categorical_feats]
        y = df["score"]

        # Preprocessor
        self.preprocessor = ColumnTransformer([
            ("num", MinMaxScaler(), self.numeric_feats),
            ("cat", OneHotEncoder(handle_unknown="ignore"), self.categorical_feats),
        ])

        # Split data for model evaluation
        X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.2, random_state=42)

        # Define multiple model pipelines
        self.models = {}
        model_configs = {
            "XGBoost_1": (XGBRegressor, {"n_estimators": 500, "learning_rate": 0.05, "max_depth": 5, "random_state": 42}),
            "XGBoost_2": (XGBRegressor, {"n_estimators": 400, "learning_rate": 0.1, "max_depth": 4, "random_state": 43}),
            "RandomForest": (RandomForestRegressor, {"n_estimators": 100, "max_depth": 10, "random_state": 42}),
            "GradientBoosting": (GradientBoostingRegressor, {"n_estimators": 100, "learning_rate": 0.1, "max_depth": 3, "random_state": 42}),
        }

        best_score = -float('inf')
        self.best_model_name = None

        for name, (RegressorClass, params) in model_configs.items():
            model_pipeline = Pipeline([
                ("preprocessor", self.preprocessor),
                ("regressor", RegressorClass(**params))
            ])
            model_pipeline.fit(X_train, y_train)
            self.models[name] = model_pipeline

            # Evaluate model
            y_pred = model_pipeline.predict(X_val)
            score = r2_score(y_val, y_pred) # Using R-squared as evaluation metric
            print(f"Model {name} R-squared: {score:.4f}")

            if score > best_score:
                best_score = score
                self.best_model_name = name
        
        self.best_model = self.models[self.best_model_name]
        print(f"Best model selected: {self.best_model_name} with R-squared: {best_score:.4f}")

    def recommend(self, garment_type: str, prefs: dict, climate: dict, top_k: int = 8):
        df = self.raw.copy()

        # Filter garments
        df = df[df["garment_types"].str.contains(garment_type, case=False, na=False)]
        if df.empty:
            return pd.DataFrame()

        # Climate injection
        temp = climate.get("temp_c", 25.0)
        humidity = climate.get("humidity", 60.0)
        df["temp_c"] = temp
        df["humidity"] = humidity

        # Preferences
        fiber_pref = [f.lower() for f in prefs.get("preferred_fibers", [])]
        weave_pref = [w.lower() for w in prefs.get("preferred_weaves", [])]

        df["fiber_pref"] = df["fiber"].str.lower().isin(fiber_pref).astype(int)
        df["weave_pref"] = df["weave"].str.lower().isin(weave_pref).astype(int)

        # Predict ML score using the best performing model
        X_pred = df[self.numeric_feats + self.categorical_feats]
        df["ml_score"] = self.best_model.predict(X_pred)

        # Blend ML score + preference bonuses
        df["score"] = df["ml_score"] \
                      + 2.0 * df["fiber_pref"] \
                      + 1.5 * df["weave_pref"]

        # Climate-aware adjustment
        def climate_boost(row):
            boost = 0
            if temp >= 25 and row["breathability"] > 0.7:
                boost += 1.5
            if temp < 15 and row["warmth"] > 0.7:
                boost += 1.5
            if humidity > 60 and "moisture_wicking" in row and row["moisture_wicking"]:
                boost += 1.0
            return boost

        df["score"] += df.apply(climate_boost, axis=1)

        # Rank & return
        cols = ["fabric","fiber","weave","warmth","breathability","sustainability","score","garment_types","gsm","moisture_wicking","uv_protection","durability","comfort"]
        return df.sort_values("score", ascending=False).head(top_k)[cols]

    def evaluate_model(self):
        print("Evaluating the recommendation model...")
        # Features and target
        X = self.raw[self.numeric_feats + self.categorical_feats]
        y = self.raw["score"]

        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        # Create and train a new pipeline for evaluation
        eval_model = Pipeline([
            ("preprocessor", self.preprocessor),
            ("regressor", XGBRegressor(
                n_estimators=500,
                learning_rate=0.05,
                max_depth=5,
                random_state=42,
                objective='reg:squarederror'
            ))
        ])
        eval_model.fit(X_train, y_train)

        # Make predictions
        y_pred = eval_model.predict(X_test)

        # Calculate metrics
        mse = mean_squared_error(y_test, y_pred)
        rmse = mse**0.5
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)

        print(f"Mean Squared Error (MSE): {mse:.4f}")
        print(f"Root Mean Squared Error (RMSE): {rmse:.4f}")
        print(f"Mean Absolute Error (MAE): {mae:.4f}")
        print(f"R-squared (R2): {r2:.4f}")
        print(f"The model evaluation is complete: MSE: {mse:.2f}, RMSE: {rmse:.2f}, MAE: {mae:.2f}, R2: {r2:.2f}")
