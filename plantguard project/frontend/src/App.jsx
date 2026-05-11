import React, { useState, useRef } from 'react';
import axios from 'axios';
import { 
  Leaf, 
  Upload, 
  X, 
  Activity, 
  Bug, 
  HeartPulse, 
  Sprout, 
  ShieldAlert,
  Loader2,
  Image as ImageIcon
} from 'lucide-react';

function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setImage(file);
        setPreview(URL.createObjectURL(file));
        setResult(null);
        setError(null);
      } else {
        setError('Please select a valid image file.');
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const removeImage = () => {
    setImage(null);
    setPreview(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const analyzeImage = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', image);

    try {
      // Connects to our deployed Vercel backend
      const response = await axios.post('https://plantguard-pro-api.vercel.app/api/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze the image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="header">
        <div className="logo-container">
          <Leaf size={28} />
          <span>PlantGuard</span>
          <span className="pro-badge">PRO</span>
        </div>
      </header>

      <main className="container">
        <div className="hero">
          <h1>Diagnose and Cure Your Plants</h1>
          <p>
            Upload a photo of your sick plant. Our <span className="highlight">AI-powered system</span> will identify diseases, provide cures, and recommend the best fertilizers and pesticides.
          </p>
        </div>

        <div className="upload-card">
          {!preview ? (
            <div 
              className="upload-area"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="upload-icon-wrapper">
                <Upload size={32} />
              </div>
              <div className="upload-text">Click to upload or drag and drop</div>
              <div className="upload-hint">SVG, PNG, JPG or GIF (max. 10MB)</div>
              <input 
                type="file" 
                className="file-input" 
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
              />
            </div>
          ) : (
            <div className="preview-container">
              <img src={preview} alt="Plant preview" className="preview-image" />
              <button className="remove-btn" onClick={removeImage}>
                <X size={20} />
              </button>
            </div>
          )}

          {error && <div style={{ color: 'var(--error)', marginTop: '1rem' }}>{error}</div>}

          <button 
            className="btn" 
            onClick={analyzeImage} 
            disabled={!image || loading}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Analyzing Plant...
              </>
            ) : (
              <>
                <Activity size={20} />
                Analyze Plant Health
              </>
            )}
          </button>
        </div>

        {loading && (
          <div className="loader-container">
            <div className="spinner"></div>
            <p>Our AI is examining the leaves and stems...</p>
          </div>
        )}

        {result && !loading && (
          <div className="results-card">
            <div className="results-header">
              <div>
                <h2 className="plant-title">{result.plantName}</h2>
                <div className="health-badge">
                  {result.healthStatus === 'Healthy' || result.healthStatus.includes('Healthy') ? (
                    <Leaf size={16} color="var(--success)" />
                  ) : (
                    <ShieldAlert size={16} color="#fbbf24" />
                  )}
                  {result.healthStatus}
                </div>
              </div>
            </div>

            <div className="results-content">
              <div className="result-section">
                <h3>
                  <Bug className="section-icon alert" size={20} /> 
                  Disease / Pests
                </h3>
                <p>{result.diseaseOrPests}</p>
              </div>

              <div className="result-section">
                <h3>
                  <HeartPulse className="section-icon cure" size={20} /> 
                  Treatment Plan
                </h3>
                <p>{result.treatmentPlan}</p>
              </div>

              <div className="result-section">
                <h3>
                  <Sprout className="section-icon fert" size={20} /> 
                  Fertilizer Recommendation
                </h3>
                <p>{result.fertilizerRecommendation}</p>
              </div>

              <div className="result-section">
                <h3>
                  <ShieldAlert className="section-icon pest" size={20} /> 
                  Pesticide Recommendation
                </h3>
                <p>{result.pesticideRecommendation}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default App;
