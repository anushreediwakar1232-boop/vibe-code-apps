import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";

// Storage setup (Basic JSON persistence for the session)
const dbPath = path.resolve(process.cwd(), '.data', 'db.json');

function initDb() {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify({
      users: {
        "user1": { id: "user1", name: "Me", points: 0, badges: [] },
        "user2": { id: "user2", name: "My Friend", points: 0, badges: [] }
      },
      riddles: []
    }, null, 2));
  }
}

function readDb() {
  initDb();
  return JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
}

function writeDb(data: any) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// Ensure the db exists at startup
initDb();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const calculateBadges = (points: number) => {
  const badges = [];
  if (points >= 10) badges.push("Pre-Seed Participant");
  if (points >= 50) badges.push("Angel Investor Favorite");
  if (points >= 100) badges.push("Series A Secured");
  if (points >= 250) badges.push("Unicorn Builder");
  if (points >= 500) badges.push("Valley Visionary");
  if (points >= 1000) badges.push("Tech Billionaire");
  return badges;
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API ROUTES ---

  // Get users for leaderboard
  app.get("/api/users", (req, res) => {
    try {
      const db = readDb();
      const usersArray = Object.values(db.users).sort((a: any, b: any) => b.points - a.points);
      res.json(usersArray);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Get all solved riddles
  app.get("/api/riddles", (req, res) => {
    try {
      const db = readDb();
      res.json(db.riddles.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Add a new riddle
  app.post("/api/riddles", async (req, res) => {
    try {
      const { userId, riddleName, logicLearned } = req.body;
      
      if (!userId || !riddleName || !logicLearned) {
        return res.status(400).json({ error: "Missing required fields." });
      }

      // Generate a startup idea based on the logic using Gemini
      let startupIdea = "Idea generation failed (API Key might be missing or invalid).";
      if (process.env.GEMINI_API_KEY) {
        try {
          const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `You are a Silicon Valley startup idea generator. The user just solved a riddle titled "${riddleName}", and they learned the following logic from it: "${logicLearned}". Based strictly on this logic or concept, suggest a tech startup product idea they could build. The idea should sound ambitious, innovative, and targeted at a significant real-world problem. Format the response beautifully with a cool startup name and a concise, engaging pitch (max 3 sentences).`,
          });
          startupIdea = response.text || "No idea generated.";
        } catch (genError: any) {
            console.error("Gemini Generation Error:", genError.message);
            startupIdea = "Could not generate an idea at this time. Check server logs.";
        }
      } else {
          startupIdea = "Set your GEMINI_API_KEY in the environment to generate AI startup ideas based on your riddle logic!";
      }

      const db = readDb();
      const newRiddle = {
        id: Date.now().toString(),
        userId,
        riddleName,
        logicLearned,
        startupIdea,
        date: new Date().toISOString()
      };

      db.riddles.push(newRiddle);

      // Award Points (e.g., 10 points per riddle)
      if (db.users[userId]) {
        db.users[userId].points += 10;
        db.users[userId].badges = calculateBadges(db.users[userId].points);
      }

      writeDb(db);

      res.json(newRiddle);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });


  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
