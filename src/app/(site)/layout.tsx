import React from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <div className="pb-16 md:pb-0 print:hidden">
        <Footer />
      </div>
      <MobileBottomNav />
      <WhatsAppButton />
    </>
  );
}
