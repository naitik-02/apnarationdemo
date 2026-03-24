import SellerProducts from "@/components/(user)/pages/SellerProducts";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

const Page = async ({ params, searchParams }) => {
  const { slug } = await params;
  const sellerSlug = (slug[0]);

  const seller = await prisma.seller.findUnique({
    where: { slug: sellerSlug },
    select: {
      id: true,
      storeName: true,
      slug:true ,
      rating: true,
      storeAddress: true,
      district: true,
      state: true,
    },
  });

  if (!seller) redirect("/");

  return <SellerProducts slug={sellerSlug} seller={seller} />;
};

export default Page;
