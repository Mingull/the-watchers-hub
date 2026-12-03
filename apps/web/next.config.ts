import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
	/* config options here */
	cacheComponents: true,
	partialPrefetching: true,
	images: {
		unoptimized: process.env.NODE_ENV !== "production", // Disable optimization in development for faster builds
		remotePatterns: [
			{
				protocol: "https",
				hostname: "image.tmdb.org",
			},
			// 	new URL(process.env.BASE_API_URL ? `${process.env.BASE_API_URL}/**` : "http://localhost:3001/**"), // Allow all images from the API URL
		],
	},
	reactStrictMode: true,
};

const withNextIntl = createNextIntlPlugin({
	experimental: {
		createMessagesDeclaration: ["./messages/nl.json", "./messages/en.json"],
	},
});
export default withNextIntl(nextConfig);
