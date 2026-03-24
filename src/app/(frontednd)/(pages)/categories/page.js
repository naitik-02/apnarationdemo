import Allcategories from "@/components/(user)/pages/AllCategories";
import { getCategories, getSubCategories } from "@/lib/api";
import React from "react";


const page = async () => {
  const data = await getCategories();
  const data2 = await getSubCategories();

 
  return <Allcategories   categories={data?.categories || []}
      subcategories={data2?.subcategories || []} />;
};

export default page;
