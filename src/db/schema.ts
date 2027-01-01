import { table } from "console";
import { sql } from "drizzle-orm";
import {
  check,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";


export const roleEnum = pgEnum("role", ["admin", "user"])
export const sessionStatusEnum = pgEnum("session_status", [
    "draft",
    "published",
    "cancelled"
])
export const bookingStatusEnum = pgEnum("booking_status", ["active", "cancelled"])

export const memberships = pgTable("memberships", {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id").notNull().unique(),
    role: roleEnum("role").notNull().default("user"),
    createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
})

export const interviewSession = pgTable("interview_sessions", {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    status: sessionStatusEnum("status").notNull().default("draft"),
    timezone: text("timezone").notNull(),
    cancelreason: text("cancel_reason"),
    createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
})

//sessionId is the interviewSesh Id
export const slots = pgTable("slots", {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: uuid("session_id").notNull().references(()=>interviewSession.id, {onDelete: "cascade"}),
    startsAt: timestamp("starts_at", {withTimezone:true}).notNull(),
    endsAt: timestamp("ends_at", {withTimezone: true}).notNull()
}, (table) => [check("slot_end_after_start", sql`${table.endsAt} > ${table.startsAt}`)]
)

export const bookings = pgTable("bookings", {
    id: uuid("id").defaultRandom().primaryKey(),
    slotId: uuid("slot_id").notNull().references(()=>slots.id),
    userId: text("user_id").notNull(),
    status: bookingStatusEnum("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
})