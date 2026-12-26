import type { Metadata } from "next";
import "./globals.css";
import Header from "@/app/components/Header";

export const metadata: Metadata = {
  title: "Ox Capital Trading Group",
  description: "Automated trading, lessons and copy trading from Ox Capital.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="veins min-h-screen">
        <Header />
        {children}
        <footer className="mt-20 border-t border-[#d8b259]/20 px-6 py-8 text-center text-xs leading-5 text-[#b9a778]">
          <p>
            Trading carries a high level of risk and you can lose some or all of your money. Past performance is not a guide to future results.{" "}
            <a href="/risk-warning" className="text-[#f4de9c] underline-offset-4 hover:underline">Read the full risk warning</a>.
          </p>
          <p className="mt-2">&copy; Ox Capital Trading Group</p>
        </footer>
      </body>
    </html>
  );
}
