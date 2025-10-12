import { pgTable, integer, varchar, text, timestamp, foreignKey, real, jsonb } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const videoLists = pgTable("video_lists", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "video_lists_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	userId: varchar("user_id", { length: 255 }).notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
});

export const videos = pgTable("videos", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "videos_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	videoListId: integer("video_list_id").notNull(),
	title: varchar({ length: 255 }).notNull(),
	thumbnailUrl: varchar("thumbnail_url", { length: 2500 }),
	videoUrl: varchar("video_url", { length: 2500 }),
	description: text(),
	position: integer().default(0).notNull(),
	duration: integer(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.videoListId],
			foreignColumns: [videoLists.id],
			name: "videos_video_list_id_video_lists_id_fk"
		}),
]);

export const veoGenerations = pgTable("veo_generations", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "veo_generations_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	userId: varchar("user_id", { length: 255 }).notNull(),
	videoListId: integer("video_list_id"),
	generationType: varchar("generation_type", { length: 50 }).default('text-to-video').notNull(),
	prompt: text().notNull(),
	duration: integer().default(5).notNull(),
	aspectRatio: varchar("aspect_ratio", { length: 10 }).default('16:9').notNull(),
	quality: varchar({ length: 20 }).default('standard').notNull(),
	inputImageUrl: varchar("input_image_url", { length: 500 }),
	inputVideoUrl: varchar("input_video_url", { length: 500 }),
	seed: integer(),
	motionStrength: real("motion_strength"),
	negativePrompt: text("negative_prompt"),
	status: varchar({ length: 20 }).default('pending').notNull(),
	progress: integer().default(0).notNull(),
	errorMessage: text("error_message"),
	vertexJobId: varchar("vertex_job_id", { length: 255 }),
	vertexJobName: varchar("vertex_job_name", { length: 255 }),
	resultVideoUrl: varchar("result_video_url", { length: 500 }),
	resultThumbnailUrl: varchar("result_thumbnail_url", { length: 500 }),
	resultDuration: real("result_duration"),
	resultFileSize: integer("result_file_size"),
	estimatedTimeRemaining: integer("estimated_time_remaining"),
	generationMetadata: jsonb("generation_metadata"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	startedAt: timestamp("started_at", { mode: 'string' }),
	completedAt: timestamp("completed_at", { mode: 'string' }),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.videoListId],
			foreignColumns: [videoLists.id],
			name: "veo_generations_video_list_id_video_lists_id_fk"
		}).onDelete("cascade"),
]);
