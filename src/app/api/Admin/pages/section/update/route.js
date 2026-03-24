import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import uploadFile from "../../../../../../../middleware/upload";

// Helper: set nested object values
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
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("update_page")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const formData = await req.formData();

    const pageId = Number(formData.get("pageId"));
    const sectionId = Number(formData.get("sectionId"));
    const type = formData.get("type");

    if (!pageId || !sectionId) {
      return NextResponse.json(
        { message: "pageId and sectionId required" },
        { status: 400 }
      );
    }

    // ✅ Ensure section exists and belongs to page
    const section = await prisma.section.findFirst({
      where: {
        id: sectionId,
        pageId: pageId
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

      const fieldPath = key.replace("fields.", "");
      const match = fieldPath.match(/^instance_(\d+)\./);

      if (!match) continue;

      const index = match[1];
      const actualPath = fieldPath.replace(`instance_${index}.`, "");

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
    await prisma.section.update({
      where: { id: sectionId },
      data: {
        type: type || section.type,
        fields: fieldsArray
      }
    });

    // ✅ Return updated page (frontend safe)
    const updatedPage = await prisma.page.findUnique({
      where: { id: pageId },
      include: { sections: true }
    });

    return NextResponse.json(
      {
        message: "Section updated successfully",
        data: updatedPage
      },
      { status: 200 }
    );

  } catch (err) {
    console.error("Update section error:", err);

    return NextResponse.json(
      { message: err.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
