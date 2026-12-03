import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import { auth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: Request) {
	// Require an authenticated Better Auth session.
	const session = await auth.api.getSession({ headers: await headers() });

	if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

	const formData = await request.formData();
	const file = formData.get("file");

	if (!(file instanceof File)) return NextResponse.json({ error: "No file provided" }, { status: 400 });

	if (!ALLOWED_TYPES.includes(file.type)) return NextResponse.json({ error: "Unsupported image format" }, { status: 400 });

	if (file.size === 0 || file.size > MAX_FILE_SIZE) return NextResponse.json({ error: "Image must be between 1 byte and 2 MB" }, { status: 400 });

	const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];

	const filePath = `${session.user.id}/${randomUUID()}.${extension}`;

	const { error } = await supabase.storage.from("avatars").upload(filePath, file, {
		contentType: file.type,
		cacheControl: "3600",
		upsert: false,
	});

	if (error) {
		console.error("Avatar upload failed:", error);

		return NextResponse.json({ error: "Failed to upload avatar" }, { status: 500 });
	}

	const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);

	return NextResponse.json({ url: data.publicUrl, path: filePath });
}
