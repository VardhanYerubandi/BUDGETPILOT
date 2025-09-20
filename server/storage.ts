import { users, scenarios, usageTracking, sessions, type User, type InsertUser, type Scenario, type InsertScenario, type Usage, type InsertUsage, type Session, type InsertSession } from "@shared/schema";
import { db } from "./db";
import { eq, desc, lt, gt, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

// Storage interface with all CRUD methods needed for CFO Helper
export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
  
  // Scenario management
  getScenario(id: string): Promise<Scenario | undefined>;
  getScenariosByUser(userId: string): Promise<Scenario[]>;
  createScenario(scenario: InsertScenario): Promise<Scenario>;
  updateScenario(id: string, updates: Partial<InsertScenario>): Promise<Scenario | undefined>;
  deleteScenario(id: string): Promise<boolean>;
  
  // Usage tracking
  getUsage(userId: string): Promise<Usage | undefined>;
  createUsage(usage: InsertUsage): Promise<Usage>;
  updateUsage(userId: string, updates: Partial<InsertUsage>): Promise<Usage | undefined>;
  
  // Session management
  createSession(session: InsertSession): Promise<Session>;
  getSession(token: string): Promise<Session | undefined>;
  getValidSession(token: string): Promise<Session | undefined>;
  deleteSession(token: string): Promise<boolean>;
  deleteExpiredSessions(): Promise<number>;
  
  // Usage tracking with atomic operations
  incrementScenarioCount(userId: string): Promise<Usage | undefined>;
  incrementReportCount(userId: string, cost: number): Promise<Usage | undefined>;
  upsertUsage(userId: string): Promise<Usage>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 12);
    const [user] = await db
      .insert(users)
      .values({ ...insertUser, password: hashedPassword })
      .returning();
    return user;
  }
  
  async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
  
  // Scenario methods
  async getScenario(id: string): Promise<Scenario | undefined> {
    const [scenario] = await db.select().from(scenarios).where(eq(scenarios.id, id));
    return scenario || undefined;
  }
  
  async getScenariosByUser(userId: string): Promise<Scenario[]> {
    return await db.select().from(scenarios)
      .where(eq(scenarios.userId, userId))
      .orderBy(desc(scenarios.createdAt));
  }
  
  async createScenario(scenario: InsertScenario): Promise<Scenario> {
    const [newScenario] = await db
      .insert(scenarios)
      .values(scenario)
      .returning();
    return newScenario;
  }
  
  async updateScenario(id: string, updates: Partial<InsertScenario>): Promise<Scenario | undefined> {
    const [updated] = await db
      .update(scenarios)
      .set(updates)
      .where(eq(scenarios.id, id))
      .returning();
    return updated || undefined;
  }
  
  async deleteScenario(id: string): Promise<boolean> {
    const result = await db.delete(scenarios).where(eq(scenarios.id, id)).returning({ id: scenarios.id });
    return result.length > 0;
  }
  
  // Usage tracking methods
  async getUsage(userId: string): Promise<Usage | undefined> {
    const [usage] = await db.select().from(usageTracking).where(eq(usageTracking.userId, userId));
    return usage || undefined;
  }
  
  async createUsage(usage: InsertUsage): Promise<Usage> {
    const [newUsage] = await db
      .insert(usageTracking)
      .values(usage)
      .returning();
    return newUsage;
  }
  
  async updateUsage(userId: string, updates: Partial<InsertUsage>): Promise<Usage | undefined> {
    const [updated] = await db
      .update(usageTracking)
      .set({ ...updates, lastUsed: new Date() })
      .where(eq(usageTracking.userId, userId))
      .returning();
    return updated || undefined;
  }
  
  // Session methods
  async createSession(session: InsertSession): Promise<Session> {
    const [newSession] = await db
      .insert(sessions)
      .values(session)
      .returning();
    return newSession;
  }
  
  async getSession(token: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.token, token));
    return session || undefined;
  }
  
  async getValidSession(token: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions)
      .where(
        sql`${sessions.token} = ${token} AND ${sessions.expiresAt} > ${new Date()}`
      );
    return session || undefined;
  }
  
  async deleteSession(token: string): Promise<boolean> {
    const result = await db.delete(sessions).where(eq(sessions.token, token)).returning({ id: sessions.id });
    return result.length > 0;
  }
  
  async deleteExpiredSessions(): Promise<number> {
    const result = await db.delete(sessions)
      .where(lt(sessions.expiresAt, new Date()))
      .returning({ id: sessions.id });
    return result.length;
  }
  
  // Atomic usage tracking operations
  async incrementScenarioCount(userId: string): Promise<Usage | undefined> {
    // Upsert usage record first
    await this.upsertUsage(userId);
    
    // Atomic increment with billing
    const [updated] = await db
      .update(usageTracking)
      .set({
        scenarioCount: sql`scenario_count + 1`,
        totalBilled: sql`total_billed + 0.50`,
        lastUsed: new Date()
      })
      .where(eq(usageTracking.userId, userId))
      .returning();
    return updated || undefined;
  }
  
  async incrementReportCount(userId: string, cost: number = 2.0): Promise<Usage | undefined> {
    // Upsert usage record first
    await this.upsertUsage(userId);
    
    // Atomic increment with billing
    const [updated] = await db
      .update(usageTracking)
      .set({
        reportCount: sql`report_count + 1`,
        totalBilled: sql`total_billed + ${cost}`,
        lastUsed: new Date()
      })
      .where(eq(usageTracking.userId, userId))
      .returning();
    return updated || undefined;
  }
  
  async upsertUsage(userId: string): Promise<Usage> {
    // Try to insert, if user already exists it will be ignored
    try {
      const [newUsage] = await db
        .insert(usageTracking)
        .values({ userId })
        .returning();
      return newUsage;
    } catch (error) {
      // If insert fails due to unique constraint, get existing record
      const existing = await this.getUsage(userId);
      if (existing) {
        return existing;
      }
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();
