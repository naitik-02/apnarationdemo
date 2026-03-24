import Category from "@/components/(user)/pages/Category";
import React from "react";

const page = async ({ params }) => {
  const { slug } = await params;
  return <Category slug={slug} />;
};

export default page;
