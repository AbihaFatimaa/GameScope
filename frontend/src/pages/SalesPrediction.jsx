import { useEffect, useState } from "react";
import { api } from "../services/api";

const initialForm = {
  Platform: "",
  Year_of_Release: "",
  Genre: "",
  Publisher: "",
  Developer: "",
  Rating: "",
};

export default function SalesPrediction() {
  const [form, setForm] = useState(initialForm);
  const [options, setOptions] = useState({
    platforms: [],
    genres: [],
    publishers: [],
    developers: [],
    years: [],
  });
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.getFilterOptions()
      .then((result) => {
        if (active) setOptions(result);
      })
      .catch((err) => {
        if (active) setError(`Unable to load dataset options: ${err.message}`);
      })
      .finally(() => {
        if (active) setLoadingOptions(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setPrediction(null);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (Object.values(form).some((value) => !String(value).trim())) {
      setError("Please complete all six fields.");
      return;
    }

    const payload = {
      ...form,
      Year_of_Release: Number(form.Year_of_Release),
    };

    if (
      !Number.isInteger(payload.Year_of_Release) ||
      payload.Year_of_Release < 1970 ||
      payload.Year_of_Release > 2030
    ) {
      setError("Enter a valid release year between 1970 and 2030.");
      return;
    }

    setPredicting(true);
    setError("");
    setPrediction(null);

    try {
      const result = await api.predictSales(payload);
      setPrediction(result);
    } catch (err) {
      setError(err.message || "Unable to generate prediction.");
    } finally {
      setPredicting(false);
    }
  };

  return (
    <main className="dashboard-content feature-page">
      <header className="page-heading">
        <div>
          <span className="eyebrow">MACHINE LEARNING</span>
          <h1>Sales Prediction</h1>
          <p>
            Estimate global sales using the GameScope Random Forest model.
          </p>
        </div>
        <span className="live-indicator">
          <span className="live-dot" />
          MODEL CONNECTED
        </span>
      </header>

      <section className="feature-panel prediction-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">MODEL INPUT</span>
            <h2>Enter game characteristics</h2>
            <p className="panel-description">
              Choose the supported attributes used by the trained model.
            </p>
          </div>
        </div>

        {loadingOptions ? (
          <div className="page-status">Loading dataset options...</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <datalist id="gamescope-developers">
              {options.developers.map((developer) => (
                <option value={developer} key={developer} />
              ))}
            </datalist>

            <div className="prediction-form-grid">
              <div className="form-field">
                <label htmlFor="prediction-platform">Platform</label>
                <select
                  id="prediction-platform"
                  value={form.Platform}
                  onChange={(event) => updateField("Platform", event.target.value)}
                  required
                >
                  <option value="">Select platform</option>
                  {options.platforms.map((item) => (
                    <option value={item} key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="prediction-year">Release year</label>
                <select
                  id="prediction-year"
                  value={form.Year_of_Release}
                  onChange={(event) => updateField("Year_of_Release", event.target.value)}
                  required
                >
                  <option value="">Select year</option>
                  {options.years.map((item) => (
                    <option value={item} key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="prediction-genre">Genre</label>
                <select
                  id="prediction-genre"
                  value={form.Genre}
                  onChange={(event) => updateField("Genre", event.target.value)}
                  required
                >
                  <option value="">Select genre</option>
                  {options.genres.map((item) => (
                    <option value={item} key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="prediction-publisher">Publisher</label>
                <select
                  id="prediction-publisher"
                  value={form.Publisher}
                  onChange={(event) => updateField("Publisher", event.target.value)}
                  required
                >
                  <option value="">Select publisher</option>
                  {options.publishers.map((item) => (
                    <option value={item} key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="prediction-developer">Developer</label>
                <select
                    id="prediction-developer"
                    value={form.Developer}
                    onChange={(event) => updateField("Developer", event.target.value)}
                    required
                    >
                    <option value="">Select developer</option>
                    {options.developers.map((item) => (
                        <option value={item} key={item}>{item}</option>
                    ))}
                    </select>
              </div>

              <div className="form-field">
                <label htmlFor="prediction-rating">Content rating</label>
                <select
                  id="prediction-rating"
                  value={form.Rating}
                  onChange={(event) => updateField("Rating", event.target.value)}
                  required
                >
                  <option value="">Select rating</option>
                  <option value="E">E</option>
                  <option value="E10+">E10+</option>
                  <option value="T">T</option>
                  <option value="M">M</option>
                  <option value="AO">AO</option>
                  <option value="RP">RP</option>
                </select>
              </div>
            </div>

            {error && <div className="page-status error">{error}</div>}

            <div className="feature-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setForm(initialForm);
                  setPrediction(null);
                  setError("");
                }}
              >
                Reset form
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={predicting}
              >
                {predicting ? "Predicting..." : "Predict global sales"}
              </button>
            </div>
          </form>
        )}
      </section>

      {prediction && (
        <section className="prediction-result">
          <span className="eyebrow">MODEL OUTPUT</span>
          <h2>Estimated Global Sales</h2>
          <div className="prediction-value">
            {Number(prediction.predicted_global_sales).toFixed(3)}
          </div>
          <p>{prediction.unit || "million units"}</p>
          <span className="prediction-caption">
            Estimate for the submitted game characteristics.
          </span>
        </section>
      )}

      <div className="prediction-disclaimer">
        <strong>Model limitation:</strong> This estimate reflects patterns
        learned from historical records. It is not a guaranteed forecast
        of future sales. Predictions can be less reliable for rare or
        unfamiliar combinations of attributes.
      </div>
    </main>
  );
}