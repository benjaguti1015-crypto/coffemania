import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WhatsappFlotante } from "@/components/WhatsappFlotante";

export default function TiendaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsappFlotante />
    </>
  );
}
