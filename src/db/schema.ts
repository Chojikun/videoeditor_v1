import { integer, pgTable, varchar, text, timestamp } from "drizzle-orm/pg-core";

// Videos table - now contains all video data including list information
export const videosTable = pgTable("videos", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id", { length: 255 }).notNull(), // Clerk user ID
  listTitle: varchar("list_title", { length: 255 }).notNull(), // Video list title
  listDescription: text("list_description"), // Video list description
  title: varchar({ length: 255 }).notNull(), // Video title
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  videoUrl: varchar("video_url", { length: 500 }),
  description: text(), // Video description
  position: integer().notNull().default(0), // For ordering videos within a list
  duration: integer(), // Duration in seconds
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
