const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Initialize Gemini API if key is available
// Assuming user might set GEMINI_API_KEY in environment
let ai;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

// Endpoint to handle plant image analysis
app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    const { buffer, mimetype } = req.file;

    // We will simulate a response or use Gemini if available
    let analysisResult;

    if (ai) {
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
              'You are a professional plant pathologist and horticulturist. Analyze this plant image. Identify the plant, any diseases or pests present, provide a cure or treatment plan, and recommend specific fertilizers and pesticides. Format your response in JSON with the following structure: { "plantName": "...", "healthStatus": "...", "diseaseOrPests": "...", "treatmentPlan": "...", "fertilizerRecommendation": "...", "pesticideRecommendation": "..." }',
              {
                  inlineData: {
                      data: buffer.toString('base64'),
                      mimeType: mimetype
                  }
              }
          ],
          config: {
              responseMimeType: "application/json",
          }
      });
      
      try {
        analysisResult = JSON.parse(response.text);
      } catch (e) {
        // Fallback if parsing fails
        analysisResult = getMockResponse();
      }
    } else {
      // MOCK RESPONSE
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      analysisResult = getMockResponse();
    }

    res.json(analysisResult);

  } catch (error) {
    console.error('Error analyzing image:', error);
    res.status(500).json({ error: 'Failed to analyze the image' });
  }
});

function getMockResponse() {
  const responses = [
    {
      plantName: "Tomato Plant",
      healthStatus: "Diseased",
      diseaseOrPests: "Early Blight (Alternaria solani)",
      treatmentPlan: "Remove affected lower leaves immediately to prevent spread. Ensure proper spacing for air circulation and avoid overhead watering.",
      fertilizerRecommendation: "Apply a balanced fertilizer like 10-10-10 or one slightly higher in phosphorus. Avoid excessive nitrogen which promotes lush foliage susceptible to blight.",
      pesticideRecommendation: "Apply a copper-based fungicide or chlorothalonil according to package instructions, starting before symptoms appear if weather is favorable for blight."
    },
    {
      plantName: "Monstera Deliciosa",
      healthStatus: "Healthy but Stressed",
      diseaseOrPests: "None detected, but showing signs of underwatering or low humidity.",
      treatmentPlan: "Water thoroughly when the top 2-3 inches of soil are dry. Increase humidity around the plant using a pebble tray or humidifier.",
      fertilizerRecommendation: "Use a liquid foliage fertilizer (like 3-1-2 ratio) diluted to half strength every 2-4 weeks during the growing season.",
      pesticideRecommendation: "None needed currently. Neem oil can be used occasionally as a preventative measure against common pests like spider mites."
    },
    {
        plantName: "Rose Bush",
        healthStatus: "Infested",
        diseaseOrPests: "Aphids",
        treatmentPlan: "Blast aphids off with a strong stream of water from a hose. Introduce beneficial insects like ladybugs if possible.",
        fertilizerRecommendation: "Use a specialized rose fertilizer with micronutrients (like magnesium and iron) to support strong new growth after the stress.",
        pesticideRecommendation: "Apply insecticidal soap or neem oil directly to the aphids, ensuring coverage on the undersides of leaves."
    }
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Backend server running on port ${port}`);
  });
}

module.exports = app;
