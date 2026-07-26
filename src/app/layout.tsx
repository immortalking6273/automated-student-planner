import "./globals.css";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Automated Student Planner (ASP)",
  description: "AI-Powered Student Productivity & Knowledge Workspace",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
