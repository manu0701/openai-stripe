import type { Metadata } from "next";
import "./globals.css";
import ThemeProvider from './components/ThemeProvider';

export const metadata: Metadata = {
  title: "LaunchCheck",
  description: "Analyze your landing page launch readiness",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="font-sans antialiased"
      >
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
