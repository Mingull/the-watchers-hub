"use client";

import { Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth/client";
import { signUp } from "@/server/auth/sign-up";
import { DiscordIcon, GoogleIcon } from "@mingull/icons";
import { Button } from "@mingull/ui/components/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@mingull/ui/components/card";
import { FieldSet } from "@mingull/ui/components/field";
import { useAppForm } from "@mingull/ui/hooks/forms";
import { cn } from "@mingull/ui/lib/utils";
import { defineStepper } from "@stepperize/react/headless";
import { revalidateLogic } from "@tanstack/react-form";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Balancer } from "react-wrap-balancer";
import { toast } from "sonner";
import { signUpFormSchema, stepOneSchema, stepThreeSchema, stepTwoSchema } from "./schemas";
import { sharedSignUpForm } from "./shared-form";
import { StepOneCredentials } from "./steps/step-1-credentials";
import { StepTwoPersonalInfo } from "./steps/step-2-personal-info";
import { StepThreePreferences } from "./steps/step-3-preferences";

export function SignupForm({ className, ...props }: React.ComponentProps<"div">) {
	const t = useTranslations("auth.sign-up");
	const [errorMessage, setErrorMessage] = useState<string | null>(null); // global error message state

	const form = useAppForm({
		...sharedSignUpForm,
		validationLogic: revalidateLogic(),
		validators: {
			onDynamic: signUpFormSchema,
		},
		onSubmit: async ({ value }) => {
			setErrorMessage(null);

			const { error } = await signUp({
				email: value.stepOne.email,
				password: value.stepOne.password,
				bio: value.stepTwo.bio,
				username: value.stepTwo.username,
				franchises: value.stepThree.interestedFranchises,
				genres: value.stepThree.interestedGenres,
			});

			if (error) {
				setErrorMessage(error.message || "Failed to sign up.");
				toast.error(error.message || "Failed to sign up.", { position: "top-center" });
				return;
			}

			form.reset();
			toast.success("Signed up successfully!", { position: "top-center" });
		},
	});

	const stepper = defineStepper(
		[
			{ id: "credentials", title: t("steps.credentials.title"), subtitle: t("steps.credentials.subtitle"), schema: stepOneSchema },
			{ id: "personal-info", title: t("steps.personal-info.title"), subtitle: t("steps.personal-info.subtitle"), schema: stepTwoSchema },
			{ id: "preferences", title: t("steps.preferences.title"), subtitle: t("steps.preferences.subtitle"), schema: stepThreeSchema },
		],
		{ linear: true },
	).useStepper();

	const handleSignInProvider = async (provider: "google" | "discord") => {
		await authClient.signIn.social({ provider, callbackURL: "/dashboard" });
	};

	return (
		<div className={cn("flex w-full flex-col gap-4", className)} {...props}>
			<Card>
				<CardContent className="flex gap-2 sm:gap-4">
					{stepper.steps.map((step, index) => {
						const isComplete = stepper.state(step.id) === "complete";
						const isCurrent = stepper.index === index;

						return (
							<button
								key={step.id}
								type="button"
								className="flex min-w-0 flex-1 flex-col items-center gap-2 rounded-lg px-1 py-1 text-center"
								onClick={() => stepper.goTo(step.id)}
								aria-current={isCurrent ? "step" : undefined}
							>
								<span
									className={cn(
										"bg-muted flex size-8 items-center justify-center rounded-full border text-sm font-medium",
										isCurrent && "border-primary border-2",
										isComplete && "bg-primary text-primary-foreground border-primary",
									)}
								>
									{isComplete ?
										<Check className="size-4" />
									:	index + 1}
								</span>
								<span className="truncate text-xs font-medium text-balance sm:text-sm">{step.title}</span>
								<span className="text-muted-foreground hidden text-xs text-balance sm:block">{step.subtitle}</span>
							</button>
						);
					})}
				</CardContent>
			</Card>

			{/* <Card className="flex flex-col justify-center gap-6 border backdrop-blur-md"></Card> */}

			<Card>
				<CardHeader className="items-center text-center">
					<CardTitle className="text-xl">{t("title", { title: "The Watchers Hub" })}</CardTitle>
					<CardDescription>
						<Balancer>{t("subtitle", { title: "The Watchers Hub" })}</Balancer>
					</CardDescription>
				</CardHeader>
				<CardContent className="pt-5">
					<form
						onSubmit={(e) => {
							e.preventDefault();
							form.handleSubmit();
						}}
					>
						<div className="flex flex-col gap-5">
							{errorMessage ?
								<div className="text-destructive text-center text-sm">{errorMessage}</div>
							:	null}
							<FieldSet className="flex flex-col gap-4">
								{stepper.index === 0 && (
									<form.FormGroup name="stepOne" validators={{ onDynamic: stepOneSchema }} onGroupSubmit={({ value }) => stepper.next(value)}>
										{(formGroup) => (
											<div className="flex flex-col gap-3">
												<StepOneCredentials form={form} className={cn()} />
												<span></span>
												<Button type="button" onClick={formGroup.handleSubmit} disabled={form.state.isSubmitting}>
													{t("actions.next")}
												</Button>
											</div>
										)}
									</form.FormGroup>
								)}

								{stepper.index === 1 && (
									<form.FormGroup name="stepTwo" validators={{ onDynamic: stepTwoSchema }} onGroupSubmit={({ value }) => stepper.next(value)}>
										{(formGroup) => (
											<div className="flex flex-col gap-3">
												<StepTwoPersonalInfo form={form} className={cn()} />
												<div className="flex flex-row gap-3">
													<Button type="button" variant="outline" className="flex-1" onClick={() => stepper.prev()}>
														{t("actions.back")}
													</Button>
													<Button type="button" className="flex-1" onClick={formGroup.handleSubmit} disabled={form.state.isSubmitting}>
														{t("actions.next")}
													</Button>
												</div>
											</div>
										)}
									</form.FormGroup>
								)}
								{stepper.index === 2 && (
									<form.FormGroup name="stepThree" validators={{ onDynamic: stepThreeSchema }} onGroupSubmit={() => form.handleSubmit()}>
										{(formGroup) => (
											<div className="flex flex-col gap-3">
												<StepThreePreferences form={form} className={cn()} />
												<div className="flex flex-row gap-3">
													<Button type="button" variant="outline" className="flex-1" onClick={() => stepper.prev()}>
														{t("actions.back")}
													</Button>
													<Button type="button" className="flex-1" onClick={formGroup.handleSubmit} disabled={form.state.isSubmitting}>
														{t("actions.create")}
													</Button>
												</div>
											</div>
										)}
									</form.FormGroup>
								)}

								<div className="text-center text-sm">
									{t("have-account")}{" "}
									<Link href="/sign-in" className="underline underline-offset-4">
										{t("linkText")}
									</Link>
								</div>
							</FieldSet>
							<div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
								<span className="bg-card text-muted-foreground relative z-10 px-2">{t("divider")}</span>
							</div>
							<div className="grid gap-4 sm:grid-cols-2">
								<Button
									variant="outline"
									type="button"
									className="w-full"
									onClick={() => handleSignInProvider("google")}
									aria-label={t("continue", { provider: "Google" })}
								>
									<GoogleIcon className="text-foreground" />
									{t("continue", { provider: "Google" })}
								</Button>
								<Button
									variant="outline"
									type="button"
									className="w-full"
									onClick={() => handleSignInProvider("discord")}
									aria-label={t("continue", { provider: "Discord" })}
								>
									<DiscordIcon className="text-foreground" />
									{t("continue", { provider: "Discord" })}
								</Button>
							</div>
						</div>
					</form>
				</CardContent>
				<CardFooter>
					<div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
						<Balancer>
							{t.rich("tos", {
								tos: (chunks) => (
									// @ts-expect-error
									<Link href="/terms-of-service" className="underline">
										{chunks}
									</Link>
								),
								privacy: (chunks) => (
									// @ts-expect-error
									<Link href="/privacy-policy" className="underline">
										{chunks}
									</Link>
								),
							})}
						</Balancer>
					</div>
				</CardFooter>
			</Card>
		</div>
	);
}
