import ModernFooter from "@/components/Layout/Footer";
import Navbar from "@/components/Layout/Navbar";


export default function Layout({ children }) {
  return (
    <>
   <Navbar/>
      <main>{children}</main>
    <ModernFooter/>
    </>
  );
}
