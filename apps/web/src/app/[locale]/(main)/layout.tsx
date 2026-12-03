import { Header } from "@/components/header";
import { routing } from "@/i18n/routing";
import "@mingull/ui/globals.css";
import { hasLocale } from "next-intl";

export default async function MainLayout({ children, params }: LayoutProps<"/[locale]">) {
	const { locale: raw } = await params;
	const locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;

	return (
		<>
			<Header locale={locale} />
			<main className="grow">{children}</main>
			{/* <Footer /> */}
		</>
	);
}
