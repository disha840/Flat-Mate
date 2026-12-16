
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./components/Navbar";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "./context/authcontext";
import { HouseholdProvider } from "./context/householdContext";
import GoogleProvider from "./components/GoogleProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FlatMate",
  description: "Shared Living, Simplified",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GoogleProvider>
          <AuthProvider>
            <HouseholdProvider>
              <Navbar />
              {children}
            </HouseholdProvider>
          </AuthProvider>
        </GoogleProvider>
      </body>
    </html>
  );
}
