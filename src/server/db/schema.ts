import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).defaultNow().notNull();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true }).defaultNow().notNull();

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: varchar("email", { length: 320 }).notNull(),
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
    passwordHash: text("password_hash").notNull(),
    displayName: varchar("display_name", { length: 80 }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [uniqueIndex("users_email_unique").on(table.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: createdAt(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("sessions_token_hash_unique").on(table.tokenHash),
    index("sessions_user_id_idx").on(table.userId),
    index("sessions_expiration_idx").on(table.expiresAt),
  ],
);

export const emailVerificationTokens = pgTable(
  "email_verification_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex("email_verification_token_hash_unique").on(table.tokenHash),
    index("email_verification_owner_expiry_idx").on(
      table.userId,
      table.expiresAt,
    ),
  ],
);

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex("password_reset_token_hash_unique").on(table.tokenHash),
    index("password_reset_owner_expiry_idx").on(table.userId, table.expiresAt),
  ],
);

export const userPreferences = pgTable("user_preferences", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  timeZone: varchar("time_zone", { length: 64 }).notNull().default("UTC"),
  preferredUnits: jsonb("preferred_units")
    .$type<Record<string, string>>()
    .notNull()
    .default({}),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const dataImports = pgTable(
  "data_imports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sourceFormat: varchar("source_format", { length: 16 }).notNull(),
    status: varchar("status", { length: 24 }).notNull(),
    importedCount: integer("imported_count").notNull().default(0),
    rejectedCount: integer("rejected_count").notNull().default(0),
    duplicateCount: integer("duplicate_count").notNull().default(0),
    firstObservedAt: timestamp("first_observed_at", { withTimezone: true }),
    lastObservedAt: timestamp("last_observed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index("data_imports_user_created_idx").on(table.userId, table.createdAt),
  ],
);

export const healthMeasurements = pgTable(
  "health_measurements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    importId: uuid("import_id").references(() => dataImports.id, {
      onDelete: "set null",
    }),
    metric: varchar("metric", { length: 48 }).notNull(),
    numericValue: numeric("numeric_value", {
      precision: 14,
      scale: 4,
      mode: "number",
    }),
    textValue: text("text_value"),
    unit: varchar("unit", { length: 24 }).notNull(),
    observedAt: timestamp("observed_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      "measurements_one_value_check",
      sql`((${table.numericValue} IS NOT NULL)::int + (${table.textValue} IS NOT NULL)::int) = 1`,
    ),
    index("measurements_owner_metric_time_idx").on(
      table.userId,
      table.metric,
      table.observedAt,
    ),
    index("measurements_import_id_idx").on(table.importId),
  ],
);

export const questionnaires = pgTable(
  "questionnaires",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 80 }).notNull(),
    version: integer("version").notNull(),
    definition: jsonb("definition").$type<Record<string, unknown>>().notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex("questionnaires_slug_version_unique").on(
      table.slug,
      table.version,
    ),
  ],
);

export const questionnaireResponses = pgTable(
  "questionnaire_responses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questionnaireId: uuid("questionnaire_id")
      .notNull()
      .references(() => questionnaires.id, { onDelete: "restrict" }),
    answers: jsonb("answers").$type<Record<string, unknown>>().notNull(),
    timeZone: varchar("time_zone", { length: 64 }).notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    index("questionnaire_responses_owner_time_idx").on(
      table.userId,
      table.submittedAt,
    ),
  ],
);

export const baselineSnapshots = pgTable(
  "baseline_snapshots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    metric: varchar("metric", { length: 48 }).notNull(),
    unit: varchar("unit", { length: 24 }).notNull(),
    referenceStart: timestamp("reference_start", {
      withTimezone: true,
    }).notNull(),
    referenceEnd: timestamp("reference_end", { withTimezone: true }).notNull(),
    recentStart: timestamp("recent_start", { withTimezone: true }).notNull(),
    recentEnd: timestamp("recent_end", { withTimezone: true }).notNull(),
    status: varchar("status", { length: 32 }).notNull(),
    statistics: jsonb("statistics").$type<Record<string, unknown>>().notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    index("baseline_snapshots_owner_metric_idx").on(
      table.userId,
      table.metric,
      table.createdAt,
    ),
  ],
);

export const aiConsents = pgTable(
  "ai_consents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    policyVersion: varchar("policy_version", { length: 48 }).notNull(),
    grantedAt: timestamp("granted_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index("ai_consents_owner_granted_idx").on(table.userId, table.grantedAt),
  ],
);

export const analysisSessions = pgTable(
  "analysis_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    consentId: uuid("consent_id").references(() => aiConsents.id, {
      onDelete: "set null",
    }),
    provider: varchar("provider", { length: 32 }).notNull(),
    model: varchar("model", { length: 160 }).notNull(),
    status: varchar("status", { length: 24 }).notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [
    index("analysis_sessions_owner_started_idx").on(
      table.userId,
      table.startedAt,
    ),
  ],
);

export const insights = pgTable(
  "insights",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    analysisSessionId: uuid("analysis_session_id").references(
      () => analysisSessions.id,
      { onDelete: "cascade" },
    ),
    metric: varchar("metric", { length: 48 }),
    summary: text("summary").notNull(),
    evidence: jsonb("evidence")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: createdAt(),
  },
  (table) => [
    index("insights_owner_created_idx").on(table.userId, table.createdAt),
  ],
);

export const auditEvents = pgTable(
  "audit_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    eventType: varchar("event_type", { length: 64 }).notNull(),
    targetType: varchar("target_type", { length: 48 }),
    targetId: uuid("target_id"),
    success: boolean("success").notNull().default(true),
    createdAt: createdAt(),
  },
  (table) => [
    index("audit_events_owner_created_idx").on(table.userId, table.createdAt),
  ],
);
