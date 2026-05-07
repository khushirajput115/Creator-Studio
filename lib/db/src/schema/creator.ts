import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { usersTable } from "./auth";

export const channelProfilesTable = pgTable("channel_profiles", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  name: text("name").notNull().default(""),
  niche: text("niche").notNull().default(""),
  subs: text("subs").notNull().default(""),
  freq: text("freq").notNull().default("1 video/week"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const scriptsTable = pgTable("scripts", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  topic: text("topic").notNull().default(""),
  tone: text("tone").notNull().default("Conversational"),
  content: text("content").notNull(),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const ideasTable = pgTable("ideas", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  format: text("format").notNull().default("Tutorial"),
  note: text("note").notNull().default(""),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const dealsTable = pgTable("deals", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  brand: text("brand").notNull(),
  amount: text("amount").notNull().default(""),
  type: text("type").notNull().default("Dedicated video"),
  status: text("status").notNull().default("Pending"),
  notes: text("notes").notNull().default(""),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const checklistsTable = pgTable("checklists", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  checks: text("checks").notNull().default("[]"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertChannelProfileSchema = createInsertSchema(channelProfilesTable).omit({ id: true, updatedAt: true });
export const insertScriptSchema = createInsertSchema(scriptsTable).omit({ id: true, createdAt: true });
export const insertIdeaSchema = createInsertSchema(ideasTable).omit({ id: true, createdAt: true });
export const insertDealSchema = createInsertSchema(dealsTable).omit({ id: true, createdAt: true });

export type ChannelProfile = typeof channelProfilesTable.$inferSelect;
export type Script = typeof scriptsTable.$inferSelect;
export type Idea = typeof ideasTable.$inferSelect;
export type Deal = typeof dealsTable.$inferSelect;
export type Checklist = typeof checklistsTable.$inferSelect;
