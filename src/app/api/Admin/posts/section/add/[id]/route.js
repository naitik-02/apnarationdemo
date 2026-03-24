import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import uploadFile from "../../../../../../../../middleware/upload";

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

export async function POST(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("update_posts")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const postId = Number(params.id);
    const formData = await req.formData();

    // ✅ Check post
    const post = await prisma.blogPost.findUnique({
      where: { id: postId },
      include: { sections: true }
    });

    if (!post) {
      return NextResponse.json({ message: "Post not found" }, { status: 404 });
    }

    const sectionType = formData.get("type");

    if (!sectionType) {
      return NextResponse.json(
        { message: "Section type required" },
        { status: 400 }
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

    // ✅ Find existing section
    const existing = post.sections.find(
      s => s.type === sectionType
    );

    if (existing) {
      const updatedFields = [
        ...(existing.fields || []),
        ...fieldsArray
      ];

      await prisma.blogSection.update({
        where: { id: existing.id },
        data: { fields: updatedFields }
      });

    } else {
      const maxOrder =
        post.sections.reduce((m, s) => Math.max(m, s.order), 0) || 0;

      await prisma.blogSection.create({
        data: {
          type: sectionType,
          fields: fieldsArray,
          order: maxOrder + 1,
          blogId: postId
        }
      });
    }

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
      { message: "Section added", data: updatedPost },
      { status: 201 }
    );

  } catch (err) {
    console.error("Add section error:", err);

    return NextResponse.json(
      { message: err.message },
      { status: 500 }
    );
  }
}
