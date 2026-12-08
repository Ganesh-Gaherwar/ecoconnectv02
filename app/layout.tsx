import Footer from "../components/Footer";
import { Suspense } from "react";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import Navbar from "../components/Navbar";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  title: "EcoConnect Pune",
  description: "Find clean-up and tree-plantation events by verified NGOs in Pune.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <header className="site-header">
          <Suspense
            fallback={
              <div className="wrap nav">
                <span className="brand">EcoConnect</span>
              </div>
            }
          >
            <Navbar />
          </Suspense>
        </header>
                <div style={{ minHeight: "60vh" }}>{children}</div>
        <Footer />
      </body>
    </html>
  );
}