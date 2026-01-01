import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

async function seed() {
  const scores = await storage.getTopScores();
  if (scores.length === 0) {
    await storage.createScore({ playerName: "T-Rex", score: 100 });
    await storage.createScore({ playerName: "Raptor", score: 80 });
    await storage.createScore({ playerName: "Stego", score: 50 });
    console.log("Seeded initial scores");
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication first
  await setupAuth(app);
  registerAuthRoutes(app);
  
  await seed();

  app.get(api.scores.list.path, async (_req, res) => {
    const topScores = await storage.getTopScores();
    res.json(topScores);
  });

  app.post(api.scores.create.path, async (req, res) => {
    try {
      const input = api.scores.create.input.parse(req.body);
      const score = await storage.createScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  return httpServer;
}
