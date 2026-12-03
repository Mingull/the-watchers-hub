"use server";

import { supabase } from "@/lib/supabase";
import { randomUUID } from "node:crypto";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const AVATAR_TYPES = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
} as const;

export async function uploadAvatar(userId: string, file: File) {
	if (!(file.type in AVATAR_TYPES)) {
		throw new Error("Unsupported image format.");
	}

	if (file.size === 0 || file.size > MAX_AVATAR_SIZE) {
		throw new Error("Avatar must be smaller than 2 MB.");
	}

	const extension = AVATAR_TYPES[file.type as keyof typeof AVATAR_TYPES];
	const path = `${userId}/${randomUUID()}.${extension}`;

	const { error } = await supabase.storage.from("avatars").upload(path, file, {
		contentType: file.type,
		cacheControl: "3600",
		upsert: false,
	});

	if (error) {
		throw new Error("Failed to upload avatar.");
	}

	return {
		path,
		url: supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl,
	};
}
