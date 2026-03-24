import { NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";

import CheckAuth from "../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../utils/logActivity";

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

    if (!admin.permissions.includes("manage_media_settings")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const body = await req.json();

    const updated = await prisma.mediaSetting.upsert({
      where: { id: 1 }, 

      update: {
        thumbnail_width: body.thumbnail?.width,
        thumbnail_height: body.thumbnail?.height,
        thumbnail_crop: body.thumbnail?.crop,

        medium_maxWidth: body.medium?.maxWidth,
        medium_maxHeight: body.medium?.maxHeight,

        large_maxWidth: body.large?.maxWidth,
        large_maxHeight: body.large?.maxHeight,

        organizeUploads: body.organizeUploads,
      },

      create: {
        id: 1,

        thumbnail_width: body.thumbnail?.width,
        thumbnail_height: body.thumbnail?.height,
        thumbnail_crop: body.thumbnail?.crop,

        medium_maxWidth: body.medium?.maxWidth,
        medium_maxHeight: body.medium?.maxHeight,

        large_maxWidth: body.large?.maxWidth,
        large_maxHeight: body.large?.maxHeight,

        organizeUploads: body.organizeUploads,
      },
    });

    await logActivity(
      admin,
      "UPDATED_MEDIA_SETTING",
      `updated media setting`
    );

    return NextResponse.json(updated);

  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Server Error" },
      { status: 500 }
    );
  }
}
