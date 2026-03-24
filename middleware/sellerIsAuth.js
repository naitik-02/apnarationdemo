import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

const CheckSellerAuth = async (token) => {
  try {
    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SEC);

    const seller = await prisma.seller.findUnique({
      where: { id: Number(decoded.sellerId) },
    });

    return seller || null;
  } catch (error) {
    return null;
  }
};

export default CheckSellerAuth;
