import { getHomeData } from "@/lib/api";
import { cookies } from "next/headers";
import Homepage from "./(pages)/Homepage";

const Page = async () => {
  const cookieStore =  await cookies();   

  const lat = cookieStore.get("lat")?.value;
  const lng = cookieStore.get("lng")?.value;

  const homeData = await getHomeData(lat, lng);
console.log("home data", homeData)
  if (!homeData) return null;

  return <Homepage data={homeData} />;
};

export default Page;