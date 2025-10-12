import { relations } from "drizzle-orm/relations";
import { videoLists, videos, veoGenerations } from "./schema";

export const videosRelations = relations(videos, ({one}) => ({
	videoList: one(videoLists, {
		fields: [videos.videoListId],
		references: [videoLists.id]
	}),
}));

export const videoListsRelations = relations(videoLists, ({many}) => ({
	videos: many(videos),
	veoGenerations: many(veoGenerations),
}));

export const veoGenerationsRelations = relations(veoGenerations, ({one}) => ({
	videoList: one(videoLists, {
		fields: [veoGenerations.videoListId],
		references: [videoLists.id]
	}),
}));