import "@mingull/ui/globals.css";

export default async function AuthLayout({ children, params }: LayoutProps<"/[locale]">) {
	return <main className="grow">{children}</main>;
}
