import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { storage } from "./storage";
import { financialScenarioSchema, dbScenarioSchema, type ForecastResult, type FinancialScenario } from "@shared/schema";
import { z } from "zod";

// Financial calculation engine
class FinancialCalculator {
  static calculateForecast(scenario: FinancialScenario): ForecastResult {
    const monthlyExpenses = (
      scenario.engineerCount * scenario.engineerSalary +
      scenario.marketingSpend +
      scenario.otherExpenses
    );

    const grossMargin = (scenario.productPrice - scenario.productCogs) / scenario.productPrice;
    
    const cashFlow = [];
    let cumulativeCash = scenario.initialCash;
    let currentRevenue = scenario.monthlyRevenue;
    
    for (let month = 1; month <= 24; month++) {
      const netRevenue = currentRevenue * grossMargin;
      const netCashFlow = netRevenue - monthlyExpenses;
      cumulativeCash += netCashFlow;
      
      cashFlow.push({
        month,
        revenue: currentRevenue,
        expenses: monthlyExpenses,
        netCashFlow,
        cumulativeCash,
      });
      
      // Apply growth rate
      currentRevenue *= (1 + scenario.revenueGrowthRate / 100);
    }

    const firstMonthNetRevenue = scenario.monthlyRevenue * grossMargin;

    // Calculate runway (months until cash runs out)
    let runwayMonths = 24;
    for (let i = 0; i < cashFlow.length; i++) {
      if (cashFlow[i].cumulativeCash <= 0) {
        runwayMonths = i + 1;
        break;
      }
    }

    // Find break-even month
    let breakEvenMonth = null;
    for (let i = 0; i < cashFlow.length; i++) {
      if (cashFlow[i].netCashFlow > 0) {
        breakEvenMonth = i + 1;
        break;
      }
    }

    const metrics = {
      monthlyBurnRate: cashFlow[0]?.netCashFlow < 0 ? cashFlow[0].netCashFlow : 0,
      breakEvenMonth,
      totalRevenue12M: cashFlow.slice(0, 12).reduce((sum, month) => sum + month.revenue, 0),
      totalExpenses12M: cashFlow.slice(0, 12).reduce((sum, month) => sum + month.expenses, 0),
      profitMargin: ((firstMonthNetRevenue - monthlyExpenses) / firstMonthNetRevenue) * 100,
      revenueGrowthMoM: scenario.revenueGrowthRate,
    };

    return {
      runwayMonths,
      cashFlow,
      metrics,
    };
  }
}

// Input validation schemas
const scenarioRunSchema = z.object({
  scenario: financialScenarioSchema,
  userId: z.string().optional(), // For demo purposes, userId is optional
});

const scenarioSaveSchema = z.object({
  scenario: financialScenarioSchema,
  userId: z.string(),
});

const getUserScenariosSchema = z.object({
  userId: z.string(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(express.json());
  
  // Financial scenario calculation endpoint
  app.post("/api/scenarios/calculate", async (req, res) => {
    try {
      const { scenario, userId } = scenarioRunSchema.parse(req.body);
      
      console.log(`Calculating forecast for scenario: ${scenario.name}`);
      
      // Calculate financial forecast
      const forecast = FinancialCalculator.calculateForecast(scenario);
      
      // Track usage if userId provided
      if (userId) {
        try {
          await storage.incrementScenarioCount(userId);
          console.log(`Usage tracked for user: ${userId}`);
        } catch (error) {
          console.warn(`Failed to track usage for user ${userId}:`, error);
          // Don't fail the request if usage tracking fails
        }
      }
      
      res.json({
        success: true,
        forecast,
        scenario,
      });
    } catch (error) {
      console.error("Scenario calculation error:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: "Invalid scenario data",
          details: error.errors,
        });
      }
      
      res.status(500).json({
        success: false,
        error: "Failed to calculate scenario",
      });
    }
  });
  
  // Save scenario endpoint
  app.post("/api/scenarios", async (req, res) => {
    try {
      const { scenario, userId } = scenarioSaveSchema.parse(req.body);
      
      // Convert to database format (numbers to strings for decimal storage)
      const dbScenario = dbScenarioSchema.parse({ ...scenario, userId });
      
      const savedScenario = await storage.createScenario(dbScenario);
      
      console.log(`Scenario saved: ${savedScenario.name} for user: ${userId}`);
      
      res.json({
        success: true,
        scenario: savedScenario,
      });
    } catch (error) {
      console.error("Scenario save error:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: "Invalid scenario data",
          details: error.errors,
        });
      }
      
      res.status(500).json({
        success: false,
        error: "Failed to save scenario",
      });
    }
  });
  
  // Get user scenarios endpoint
  app.get("/api/scenarios/:userId", async (req, res) => {
    try {
      const { userId } = getUserScenariosSchema.parse({ userId: req.params.userId });
      
      const scenarios = await storage.getScenariosByUser(userId);
      
      res.json({
        success: true,
        scenarios,
      });
    } catch (error) {
      console.error("Get scenarios error:", error);
      
      res.status(500).json({
        success: false,
        error: "Failed to fetch scenarios",
      });
    }
  });
  
  // Get single scenario endpoint
  app.get("/api/scenarios/detail/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      const scenario = await storage.getScenario(id);
      
      if (!scenario) {
        return res.status(404).json({
          success: false,
          error: "Scenario not found",
        });
      }
      
      res.json({
        success: true,
        scenario,
      });
    } catch (error) {
      console.error("Get scenario error:", error);
      
      res.status(500).json({
        success: false,
        error: "Failed to fetch scenario",
      });
    }
  });
  
  // Delete scenario endpoint
  app.delete("/api/scenarios/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      const deleted = await storage.deleteScenario(id);
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: "Scenario not found",
        });
      }
      
      res.json({
        success: true,
        message: "Scenario deleted",
      });
    } catch (error) {
      console.error("Delete scenario error:", error);
      
      res.status(500).json({
        success: false,
        error: "Failed to delete scenario",
      });
    }
  });
  
  // Get usage stats endpoint
  app.get("/api/usage/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      let usage = await storage.getUsage(userId);
      
      // Create usage record if it doesn't exist
      if (!usage) {
        usage = await storage.upsertUsage(userId);
      }
      
      res.json({
        success: true,
        usage,
      });
    } catch (error) {
      console.error("Get usage error:", error);
      
      res.status(500).json({
        success: false,
        error: "Failed to fetch usage stats",
      });
    }
  });
  
  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      success: true,
      message: "CFO Helper API is running",
      timestamp: new Date().toISOString(),
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
