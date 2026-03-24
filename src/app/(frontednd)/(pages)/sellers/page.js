import AllSellers from "@/components/(user)/pages/AllSellers";
import { getNearbySellers } from "@/lib/api";

export default async function SellersPage() {
  const data = await getNearbySellers();

  return <AllSellers sellers={data.sellers || []} />;
}