import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./context/AuthContext"; // Import the provider

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "Cross-Institutional Student Document Verification",
  description:
    "Secure and efficient cross-institutional student document verification system for universities and students",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={inter.className}
        style={{
          fontFamily:
            'system-ui, -apple-system, "Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        }}
      >
        <AuthProvider>{children}</AuthProvider> {/* Wrap here */}
      </body>
    </html>
  );
}
