import prisma from "@/lib/prisma";

export const logActivity = async (user, action, description) => {
  try {
    if (!user) return;

    await prisma.activityLog.create({
      data: {
        action,
        description,
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        userEmail: user.email,
      },
    });

  } catch (err) {
    console.error("Activity log error:", err);
  }
};
