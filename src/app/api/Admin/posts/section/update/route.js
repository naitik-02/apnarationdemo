import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import uploadFile from "../../../../../../../middleware/upload";

function setNested(obj, path, value) {
  const keys = path.replace(/\]/g, "").split(/\.|\[/);
  let current = obj;

  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      current[key] = value;
    } else {
      if (!current[key]) current[key] = {};
      current = current[key];
    }
  });
}

export async function PUT(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!admin.permissions.includes("update_posts")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const formData = await req.formData();

    const postId = Number(formData.get("postId"));
    const sectionId = Number(formData.get("sectionId"));
    const type = formData.get("type");

    if (!postId || !sectionId) {
      return NextResponse.json(
        { message: "IDs required" },
        { status: 400 }
      );
    }

    // ✅ Ensure section belongs to post
    const section = await prisma.blogSection.findFirst({
      where: {
        id: sectionId,
        blogId: postId
      }
    });

    if (!section) {
      return NextResponse.json(
        { message: "Section not found" },
        { status: 404 }
      );
    }

    // ✅ Build instances
    const instancesData = {};

    for (const [key, value] of formData.entries()) {
      if (!key.startsWith("fields.")) continue;

      const path = key.replace("fields.", "");
      const match = path.match(/^instance_(\d+)\./);

      if (!match) continue;

      const index = match[1];
      const actualPath = path.replace(`instance_${index}.`, "");

      if (!instancesData[index]) instancesData[index] = {};

      let finalValue = value;

      if (value instanceof File) {
        const uploaded = await uploadFile(value);
        finalValue = uploaded.url;
      }

      setNested(instancesData[index], actualPath, finalValue);
    }

    const fieldsArray = Object.keys(instancesData)
      .sort((a, b) => a - b)
      .map(k => instancesData[k]);

    // ✅ Update section
    await prisma.blogSection.update({
      where: { id: sectionId },
      data: {
        type: type || section.type,
        fields: fieldsArray
      }
    });

    // ✅ Return updated post
    const updatedPost = await prisma.blogPost.findUnique({
      where: { id: postId },
      include: {
        sections: {
          orderBy: { order: "asc" }
        }
      }
    });

    return NextResponse.json(
      {
        message: "Section updated",
        data: updatedPost
      },
      { status: 200 }
    );

  } catch (err) {
    console.error("Update section error:", err);

    return NextResponse.json(
      { message: err.message },
      { status: 500 }
    );
  }
}
