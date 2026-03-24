import NavbarClientWrapper from "@/components/(user)/NavbarClientWrapper";
import ModernFooter from "@/components/(user)/Footer.js";
import WhatsAppButton from "@/components/(user)/Whatsaapbtn";
import ScrollToTopButton from "@/components/(user)/ScrollToTop";


export default function FrontendLayout({ children }) {
  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <NavbarClientWrapper />
      </header>
      <main className="mx-auto w-full px-2 md:px-4">
        {children}
      </main>
      <ModernFooter />
      <WhatsAppButton/>
      <ScrollToTopButton/>
    </>
  );
}
