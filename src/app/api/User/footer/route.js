
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const footer = await prisma.footerContent.findFirst({
      where: { isActive: true },
      select: {
        id: true,
        section1: true,
        section2: true,
        section3: true,
        section4: true,
        isActive: true,
      },
    });

    if (!footer) {
      return NextResponse.json(
        { message: "Footer not found", data: null },
        { status: 200 }
      );
    }

    const filteredFooter = {
      ...footer,

      section2: footer.section2?.isActive
        ? {
            ...footer.section2,
            socials:
              footer.section2.socials?.filter((s) => s.isActive) || [],
          }
        : { isActive: false, socials: [] },

      section3: footer.section3?.isActive
        ? {
            ...footer.section3,
            categories:
              footer.section3.categories?.filter((c) => c.isActive) || [],
          }
        : { isActive: false, categories: [] },

      section4: footer.section4?.isActive
        ? {
            ...footer.section4,
            appDownloads:
              footer.section4.appDownloads?.filter((a) => a.isActive) || [],
          }
        : { isActive: false, appDownloads: [] },
    };

    return NextResponse.json(
      { data: filteredFooter },
      {
        status: 200,
        headers: {
          "Cache-Control":
            "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    console.error("PUBLIC FOOTER API ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch footer", data: null },
      { status: 500 }
    );
  }
}

export const revalidate = 300;
