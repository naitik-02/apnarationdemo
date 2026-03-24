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

    if (!admin.permissions.includes("update_page")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const {id} = await params ;
    const pageId = Number(id);

    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: { sections: true }
    });

    if (!page) {
      return NextResponse.json({ message: "Page not found" }, { status: 404 });
    }

    const formData = await req.formData();
    const sectionType = formData.get("type");

    if (!sectionType) {
      return NextResponse.json({ message: "Section type required" }, { status: 400 });
    }

    const instancesData = {};

    for (const [key, value] of formData.entries()) {
      if (!key.startsWith("fields.")) continue;

      const fieldPath = key.replace("fields.", "");
      const instanceMatch = fieldPath.match(/^instance_(\d+)\./);

      const index = instanceMatch ? instanceMatch[1] : "0";
      const actualPath = instanceMatch
        ? fieldPath.replace(`instance_${index}.`, "")
        : fieldPath;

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

    const existingSection = page.sections.find(
      s => s.type === sectionType
    );

    if (existingSection) {
      const updatedFields = [
        ...(existingSection.fields || []),
        ...fieldsArray
      ];

      await prisma.section.update({
        where: { id: existingSection.id },
        data: { fields: updatedFields }
      });

    } else {
      const maxOrder =
        page.sections.reduce((m, s) => Math.max(m, s.order), 0) || 0;

      await prisma.section.create({
        data: {
          type: sectionType,
          fields: fieldsArray,
          order: maxOrder + 1,
          pageId
        }
      });
    }

    const updatedPage = await prisma.page.findUnique({
      where: { id: pageId },
      include: { sections: true }
    });

    return NextResponse.json(
      {
        message: `${fieldsArray.length} ${sectionType} instance(s) added successfully`,
        data: updatedPage
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Add section error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
