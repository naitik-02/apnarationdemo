import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import SellerShell from "@/components/Layout/SellerShell";

export default async function SellerLayout({ children }) {
  const cookieStore = await cookies(); 
  const token = cookieStore.get("sellerToken")?.value;

  if (!token) {
    redirect("/");
  }

  return <SellerShell>{children}</SellerShell>;
}
