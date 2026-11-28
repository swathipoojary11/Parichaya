import "./globals.css";
import { Inter, JetBrains_Mono, Outfit } from "next/font/google";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import DBInspector from "@/components/DBInspector";
import { MotionConfig } from "framer-motion";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata = {
  title: "PARICHAYA — AI Career Preparation Platform",
  description: "Know where you stand. Know what to improve. Become interview-ready. 100% on-device AI, zero cloud calls.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} ${outfit.variable}`}>
      <body
        className="antialiased min-h-screen"
        style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}
      >
        <ThemeProvider>
          <AuthProvider>
            <MotionConfig reducedMotion="user">
              {children}
              <DBInspector />
            </MotionConfig>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}