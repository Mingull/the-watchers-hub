"use server";

import { auth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { userFranchises, userGenres } from "@mingull/database";
import { db } from "@mingull/database/client";
import { uploadAvatar } from "./upload-avatar";

type SignUpParams = {
	email: string;
	password: string;
	username: string;
	bio?: string;
	image?: File;
	franchises?: string[];
	genres?: string[];
};

export async function signUp({ email, password, username, bio, image, franchises, genres }: SignUpParams) {
	// Sign up the user
	let session: Awaited<ReturnType<typeof auth.api.signUpEmail>>;
	let responseHeaders: Headers;
	try {
		const { headers, response } = await auth.api.signUpEmail({ returnHeaders: true, body: { email, password, bio, username, name: username } });
		responseHeaders = headers;
		session = response;
	} catch (error) {
		return { error: error instanceof Error ? error : new Error("Failed to sign up.") };
	}

	// When user is successfully signed up, upload their avatar if it is provided
	let uploadedAvatar: { path: string; url: string } | undefined;
	if (image) {
		try {
			uploadedAvatar = await uploadAvatar(session.user.id, image);

			await auth.api.updateUser({
				headers: { cookie: responseHeaders.get("set-cookie") ?? "" },
				body: { image: uploadedAvatar.url },
			});
		} catch (error) {
			// Clean up the uploaded file if saving its URL failed.
			if (uploadedAvatar) {
				await supabase.storage.from("avatars").remove([uploadedAvatar.path]);
			}

			return { error: error instanceof Error ? error : new Error("Failed to save profile picture.") };
		}
	}

	// When user is successfully signed up, save their franchises and genres in the database if they are provided
	try {
		await db.transaction(async (tx) => {
			if (franchises?.length) await tx.insert(userFranchises).values(franchises.map((franchiseId) => ({ userId: session.user.id, franchiseId })));

			if (genres?.length) await tx.insert(userGenres).values(genres.map((genreId) => ({ userId: session.user.id, genreId })));
		});
	} catch (error) {
		return { error: error instanceof Error ? error : new Error("Failed to save user data.") };
	}

	return { success: true };
}
