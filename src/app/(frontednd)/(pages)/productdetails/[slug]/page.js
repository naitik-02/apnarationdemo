import React from "react";
import ProductDetails from "../../../../../components/(user)/pages/ProductDetails";
import { cookies } from "next/headers";

async function GetProductData(slug, sellerId) {


   const cookieStore = await cookies();
  const adminToken = cookieStore.get("adminToken")?.value;


  const url = sellerId
    ? `${process.env.NEXT_PUBLIC_SERVER}/api/User/products/fetchProduct/${slug}?shop=${sellerId}`
    : `${process.env.NEXT_PUBLIC_SERVER}/api/Admin/product/fetch/${slug}`;


  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: {
        Cookie: `adminToken=${adminToken}`,
      },
    });

    console.log("🔥 STATUS:", res.status);
    if (!res.ok) {
      throw new Error("Failed to fetch");
    }
    return res.json();
  } catch (error) {
    return null;
  }
}

const page = async ({ params, searchParams }) => {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;

  const sellerId = resolvedSearchParams?.shop;

  const data = await GetProductData(slug, sellerId);

 

  return (
    <ProductDetails
      seller={data?.seller}
      product={data?.product || []}
      similarProducts={data?.similarProducts || []}
    />
  );
};
export default page;
