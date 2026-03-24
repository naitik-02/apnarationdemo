import DeliveryPartnerLoginModal from "./auth/delivery-login/page";
import LoginModal from "./auth/login/page";
import SellerLoginModal from "./auth/seller-login/page";
import "./globals.css";
import ClientProviders from "@/components/ClientProviders.js";
import PasswordGate from "@/components/PasswordGate";

export const metadata = {
  title: {
    default: "Apna Ration | Kitchen Grocery Online & Home Delivery Service",
    template: "%s | Apnaration",
  },
  description:
    "Order daily kitchen items online with Apna Ration. Get groceries, ration essentials, and kitchen products delivered safely to your home.",
  keywords: [
    "online grocery",
    "grocery delivery",
    "vegetables online",
    "fruits delivery",
    "daily essentials",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
       
        <ClientProviders>
        <DeliveryPartnerLoginModal/>
            <LoginModal/>
            <SellerLoginModal/>
             <PasswordGate>
            {children}
            </PasswordGate>
        
        </ClientProviders>
      </body>
    </html>
  );
}
