"use client";

import { AvatarUpload } from "@/components/avatar-upload";
import { authClient } from "@/lib/auth/client";
import { FieldGroup } from "@mingull/ui/components/field";
import { InputGroupAddon } from "@mingull/ui/components/input-group";
import { withForm } from "@mingull/ui/hooks/forms";
import { cn } from "@mingull/ui/lib/utils";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { sharedSignUpForm } from "../shared-form";

export const StepTwoPersonalInfo = withForm({
	...sharedSignUpForm,
	render: function Render({ form, className }) {
		const t = useTranslations("auth.sign-up.steps.personal-info");
		return (
			<FieldGroup className={cn("gap-4", className)}>
				<form.AppField name="stepTwo.pictureUrl">
					{(field) => (
						<AvatarUpload
							onChange={(file) => {
								if (!file) {
									form.setFieldValue("stepTwo.pictureUrl", undefined);
									return;
								}
								const reader = new FileReader();
								reader.onload = () => {
									if (typeof reader.result === "string") {
										form.setFieldValue("stepTwo.pictureUrl", reader.result);
									}
								};
								reader.readAsDataURL(file);
							}}
						/>
					)}
				</form.AppField>
				<form.AppField
					name="stepTwo.username"
					validators={{
						onChangeAsyncDebounceMs: 500,
						onChangeAsync: async ({ value }) => {
							if (!value || value.length < 3) return;
							const { data, error } = await authClient.isUsernameAvailable({ username: value });
							if (error) return { message: "Unable to check username availability." };
							if (!data?.available) return { message: "This username is already taken." };
						},
					}}
				>
					{(field) => {
						const isValid = field.state.meta.isValid;
						const isValidating = field.state.meta.isValidating;
						const hasValue = field.state.value.length > 0;

						return (
							<field.InputGroup label={t("fields.username.label")} placeholder={t("fields.username.placeholder")}>
								<InputGroupAddon align="inline-end">
									{hasValue && isValidating ?
										<LoaderCircle className="size-4 animate-spin" />
									: hasValue && isValid ?
										<CheckCircle2 className="size-4 text-green-500" />
									:	null}
								</InputGroupAddon>
							</field.InputGroup>
						);
					}}
				</form.AppField>

				<form.AppField name="stepTwo.bio">{(field) => <field.Textarea label={t("fields.bio.label")} placeholder={t("fields.bio.placeholder")} />}</form.AppField>
			</FieldGroup>
		);
	},
});
