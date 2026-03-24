import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

const CustomerIsAuth = async (token) => {
  try {
    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SEC);

  const user = await prisma.customer.findUnique({
  where: { id: Number(decoded.userId) }, 
});

    return user || null;

  } catch (error) {
    return null;
  }
};

export default CustomerIsAuth;
