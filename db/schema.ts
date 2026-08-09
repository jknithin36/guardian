import {
  date,
  pgTable,
  timestamp,
  uuid,
  varchar,
  text,
  pgEnum,
  jsonb,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import type { UIMessage } from "ai";
export const patients = pgTable("patients", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  dob: date("dob").notNull(),
  room: varchar("room", { length: 50 }),
  condition: varchar("condition", { length: 255 }),
  assignedDoctorId: text("assigned_doctor_id").references(() => user.id, {
    onDelete: "set null",
  }),
  assignedNurseId: text("assigned_nurse_id").references(() => user.id, {
    onDelete: "set null",
  }),
  guardianEmail: varchar("guardian_email", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export * from "./auth-schema";

export const medications = pgTable("medications", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patients.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  dosage: varchar("dosage", { length: 100 }).notNull(),
  frequency: varchar("frequency", { length: 100 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const allowlist = pgTable("allowlist", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  role: text("role").notNull().default("parent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const appointmentStatusEnum = pgEnum("appointment_status", [
  "scheduled",
  "completed",
  "cancelled",
]);

export const appointments = pgTable("appointments", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patients.id, { onDelete: "cascade" }),
  scheduledAt: timestamp("scheduled_at").notNull(),
  type: varchar("type", { length: 255 }).notNull(),
  status: appointmentStatusEnum("status").notNull().default("scheduled"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notes = pgTable("notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patients.id, { onDelete: "cascade" }),
  authorId: text("author_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  authorName: varchar("author_name", { length: 255 }).notNull(),
  authorRole: varchar("author_role", { length: 50 }).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const assistantChats = pgTable("assistant_chats", {
  id: uuid("id").primaryKey().defaultRandom(),

  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),

  messages: jsonb("messages").$type<UIMessage[]>().notNull(),

  activeStreamId: text("active_stream_id"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
