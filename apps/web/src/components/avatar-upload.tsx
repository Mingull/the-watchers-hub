"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@mingull/ui/components/avatar";
import { Button } from "@mingull/ui/components/button";
import { Input } from "@mingull/ui/components/input";
import { ImagePlus, Trash2, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface AvatarUploadProps {
	defaultValue?: string | null;
	onChange?: (file: File | null) => void;
}

export function AvatarUpload({ defaultValue, onChange }: AvatarUploadProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [file, setFile] = useState<File | null>(null);
	const [preview, setPreview] = useState<string | null>(defaultValue ?? null);

	// Generate and clean up the local image preview URL.
	useEffect(() => {
		if (!file) return;

		const url = URL.createObjectURL(file);
		setPreview(url);

		return () => URL.revokeObjectURL(url);
	}, [file]);

	function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
		const selectedFile = event.target.files?.[0];

		if (!selectedFile) return;

		const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

		if (!allowedTypes.includes(selectedFile.type)) {
			event.target.value = "";
			return;
		}

		if (selectedFile.size > 2 * 1024 * 1024) {
			event.target.value = "";
			return;
		}

		setFile(selectedFile);
		onChange?.(selectedFile);
	}

	function handleRemove() {
		setFile(null);
		setPreview(null);

		if (inputRef.current) inputRef.current.value = "";

		onChange?.(null);
	}

	return (
		<div className="flex items-center gap-4">
			<Avatar className="size-20">
				<AvatarImage src={preview ?? undefined} alt="Profile picture" />
				<AvatarFallback>
					<UserRound className="size-8" />
				</AvatarFallback>
			</Avatar>

			<div className="flex flex-col gap-2">
				<div className="flex items-center gap-2">
					<Input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={handleChange} />

					<Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
						<ImagePlus />
						Upload photo
					</Button>

					{preview && (
						<Button type="button" variant="ghost" size="icon-sm" onClick={handleRemove} aria-label="Remove profile picture">
							<Trash2 />
						</Button>
					)}
				</div>

				<p className="text-muted-foreground text-xs">JPG, PNG or WebP. Maximum 2 MB.</p>
			</div>
		</div>
	);
}
