import type { Metadata } from "next";
import StaffHeader from "./StaffHeader";

export const metadata: Metadata = {
  title: "Espace personnel, Chez Lina",
  robots: { index: false },
};

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <StaffHeader />
      {children}
    </>
  );
}
