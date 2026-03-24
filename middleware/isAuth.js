import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

const CheckAuth = async (token) => {
  try {
    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SEC);

    const user = await prisma.user.findUnique({
      where: { id: Number(decoded.userId) },
    });

    return user || null;

  } catch (error) {
    return null;
  }
};

export default CheckAuth;
