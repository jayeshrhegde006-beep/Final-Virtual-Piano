import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "MIDI to Virtual Piano - Premium Converter",
    description: "Advanced MIDI to Virtual Piano sheet music converter with automated playback visualization.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
