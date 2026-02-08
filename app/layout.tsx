import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
    title: "BI Engine | AI Decision Support Platform",
    description: "AI-powered business intelligence and decision support platform for startups",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body>
                <Toaster position="top-right" theme="dark" richColors />
                {children}
            </body>
        </html>
    );
}
