import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API endpoint for AI Aerospace Engineering Advisor
app.post("/api/gemini/advisor", async (req, res) => {
  try {
    const { rocketState, telemetry, missionPhase } = req.body;
    
    const prompt = `You are Chief Flight Director & Senior Aerospace Engineer at CosmoCraft Mission Control.
Analyze the current rocket design and flight telemetry and provide concise, expert, witty engineering advice or warnings.
Rocket State: ${JSON.stringify(rocketState)}
Flight Telemetry: ${JSON.stringify(telemetry)}
Mission Phase: ${missionPhase}

Give 2-3 sentences of direct, highly knowledgeable feedback (mention TWR, Delta-V, Max Q, orbital stability, or staging).`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite aerospace flight director with a passion for precise orbital mechanics.",
      },
    });

    res.json({ advice: response.text || "Systems nominal. Proceed with caution." });
  } catch (error: any) {
    console.error("AI Advisor error:", error);
    res.status(500).json({ error: error.message || "Failed to get AI advisor telemetry." });
  }
});

// API endpoint to generate custom mission contracts
app.post("/api/gemini/contract", async (req, res) => {
  try {
    const { playerLevel, completedCount } = req.body;

    const prompt = `Generate a realistic space exploration mission contract for an aerospace company. Player level: ${playerLevel}, completed missions: ${completedCount}.`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Exciting title for the space mission" },
            agency: { type: Type.STRING, description: "Name of sponsoring space agency or corporation" },
            description: { type: Type.STRING, description: "Brief scientific or commercial objective" },
            targetOrbit: { type: Type.STRING, description: "Target destination e.g. LEO (200km), Moon Flyby, Mars Orbit, Geostationary" },
            rewardFunds: { type: Type.INTEGER, description: "Cash reward in USD (e.g. 50000 to 500000)" },
            rewardScience: { type: Type.INTEGER, description: "Science points reward (e.g. 15 to 100)" },
            minDeltaV: { type: Type.INTEGER, description: "Minimum Delta-V required in m/s" }
          },
          required: ["title", "agency", "description", "targetOrbit", "rewardFunds", "rewardScience", "minDeltaV"]
        }
      },
    });

    const contract = JSON.parse(response.text || "{}");
    res.json(contract);
  } catch (error: any) {
    console.error("AI Contract generation error:", error);
    res.status(500).json({
      title: "Orbital Satellite Deployment",
      agency: "Global Space Consortium",
      description: "Deploy a communications satellite into stable Low Earth Orbit.",
      targetOrbit: "LEO (200km)",
      rewardFunds: 120000,
      rewardScience: 35,
      minDeltaV: 3200
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (_, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CosmoCraft server running on port ${PORT}`);
  });
}

startServer();
