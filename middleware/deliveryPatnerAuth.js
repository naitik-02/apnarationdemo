import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

const DeliveryPartnerIsAuth = async (token) => {
  try {
    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SEC);

    const partner = await prisma.deliveryPartner.findUnique({
      where: { id: Number(decoded.userId) },
    });

    return partner || null;

  } catch (error) {
    return null;
  }
};

export default DeliveryPartnerIsAuth;