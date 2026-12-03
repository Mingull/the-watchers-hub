import { SignupForm } from "@/components/auth/sign-up/signup-form";
import { LanguageSelector } from "@/components/language-selector";
import { BackgroundBoxes } from "@mingull/ui/components/background-boxes";
import { type Metadata } from "next";

export const metadata: Metadata = {
	title: "Sign Up",
	description: "Create a new account to access all features.",
};

export default function SignUpPage() {
	return (
		<div className="bg-background relative flex min-h-dvh flex-col items-center justify-center p-3 md:gap-6 sm:p-10">
			<div className="absolute top-4 right-4 z-20">
				<LanguageSelector />
			</div>
			<div className="relative z-10 w-full md:max-w-2xl xl:max-w-3xl">
				<SignupForm />
			</div>
			{/* Here comes background if possible */}
			<BackgroundBoxes cell={48} />
		</div>
	);
}
