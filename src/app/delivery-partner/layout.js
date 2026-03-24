import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DeliveryShell from "@/components/Layout/DeliveryShell";
import { DeliveryProvider } from "@/context/deliveryContext";

export default async function DeliveryPartnerLayout({ children }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("deliveryToken")?.value;

  if (!token) {
    redirect("/");
  }
  return (
    
      <DeliveryShell>{children}</DeliveryShell>
   
  );
}
