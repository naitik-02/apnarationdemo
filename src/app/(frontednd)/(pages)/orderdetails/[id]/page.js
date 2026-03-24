import OrderDetails from "@/components/(user)/pages/OrderDetails";
import React from "react";

const page = async ({ params }) => {
  const { id } = await params;
  return <OrderDetails id={id} />;
};

export default page;
