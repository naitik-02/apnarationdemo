import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../middleware/upload";
import CheckAuth from "../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();

    const section1Raw = formData.get("section1");
    if (!section1Raw)
      return NextResponse.json(
        { message: "Section 1 data is required" },
        { status: 400 }
      );

    const section1 = JSON.parse(section1Raw);

    if (formData.get("section1Logo")) {
      const file = formData.get("section1Logo");

      if (!file.type.startsWith("image/"))
        return NextResponse.json(
          { message: "Section 1 logo must be image" },
          { status: 400 }
        );

      const uploaded = await uploadFile(file);
      section1.logo = uploaded.url;
    }

    /* -------- SECTION 2 -------- */
    const section2 = formData.get("section2")
      ? JSON.parse(formData.get("section2"))
      : { isActive: true, socials: [] };

    /* -------- SECTION 3 -------- */
    const section3 = formData.get("section3")
      ? JSON.parse(formData.get("section3"))
      : { isActive: true, categories: [] };

    /* -------- SECTION 4 -------- */
    const section4 = formData.get("section4")
      ? JSON.parse(formData.get("section4"))
      : {
          isActive: true,
          copyrightText: "",
          text2: "",
          appDownloads: [],
        };

    if (section4.appDownloads?.length) {
      for (let i = 0; i < section4.appDownloads.length; i++) {
        const file = formData.get(`appImage_${i}`);

        if (file && typeof file === "object") {
          if (!file.type.startsWith("image/"))
            return NextResponse.json(
              { message: `App image ${i + 1} must be image` },
              { status: 400 }
            );

          const uploaded = await uploadFile(file);
          section4.appDownloads[i].image = uploaded.url;
        }
      }
    }

    /* ================= UPSERT ================= */

    // always maintain SINGLE footer row (id=1)
    const footer = await prisma.footerContent.upsert({
      where: { id: 1 },
      update: {
        section1,
        section2,
        section3,
        section4,
        isActive: true,
      },
      create: {
        id: 1,
        section1,
        section2,
        section3,
        section4,
        isActive: true,
      },
    });

    await logActivity(admin, "PUBLISH_FOOTER", "Footer content published");

    return NextResponse.json(
      {
        message: "Footer published successfully",
        data: footer,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("FOOTER CMS ERROR:", error);

    if (error instanceof SyntaxError)
      return NextResponse.json(
        { message: "Invalid JSON data provided" },
        { status: 400 }
      );

    return NextResponse.json(
      { message: "Server error occurred while publishing footer" },
      { status: 500 }
    );
  }
}



export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const footer = await prisma.footerContent.findUnique({
      where: { id: 1 },
    });

    return NextResponse.json(
      { data: footer || null },
      { status: 200 }
    );

  } catch (error) {
    console.error("GET FOOTER ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch footer data" },
      { status: 500 }
    );
  }
}
