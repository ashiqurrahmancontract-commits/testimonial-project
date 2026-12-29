import type { Metadata, Viewport } from "next";
import { Inter, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n/provider";

// Inter carries the English typography: clean, slightly warm, and excellent
// at small sizes — which is where a SaaS UI spends most of its time.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Hind Siliguri is the primary Bengali face. It has proper matra coverage
// and a large x-height, which keeps Bengali body copy legible at 15–16px.
const hindSiliguri = Hind_Siliguri({
  variable: "--font-bengali",
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Testimonial Spaces — Collect testimonials with ease",
    template: "%s · Testimonial Spaces",
  },
  description:
    "Create a beautiful, shareable page for your testimonials. Send the link to your learners or customers and collect every kind word in one private dashboard — in English or বাংলা.",
  applicationName: "Testimonial Spaces",
};

export const viewport: Viewport = {
  themeColor: "#FAF6EF",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${hindSiliguri.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
