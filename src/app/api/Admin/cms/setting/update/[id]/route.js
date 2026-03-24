import { NextResponse } from "next/server";
import  prisma  from "../../../../../../../lib/prisma.js"; 
import uploadFile from "../../../../../../../../middleware/upload";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../../utils/logActivity";

export async function PUT(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!admin.permissions?.includes("manage_general_settings")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const {id} = await params
    const settingId = Number(id);

    const formData = await req.formData();

    const title = formData.get("title")?.trim();

    const open_time = Number(formData.get("openTime"));
    const close_time = Number(formData.get("closeTime"));

    const storeStatus = formData.get("storeStatus") || "open";

    const logo = formData.get("logo");

    const free_delivery_threshold =
      Number(formData.get("free_delivery_threshold")) || 0;

    const platform_fee =
      Number(formData.get("platform_fee")) || 0;

    const default_delivery_charge =
      Number(formData.get("default_delivery_charge")) || 0;

    const distanceSlabs = JSON.parse(
      formData.get("distance_slabs") || "[]"
    );

    // ✅ upload logo if new
    let logoUrl;
    if (logo instanceof File) {
      const uploaded = await uploadFile(logo);
      logoUrl = uploaded.url;
    }

    // ✅ update
    const updated = await prisma.setting.update({
      where: { id: settingId },

      data: {
        title,
        storeStatus,
        open_time,
        close_time,
        free_delivery_threshold,
        platform_fee,
        default_delivery_charge,

        ...(logoUrl && { logo: logoUrl }),

        // ✅ relation update
        distance_slabs: {
          deleteMany: {}, // remove old
          create: distanceSlabs.map((slab) => ({
            min_km: Number(slab.min_km),
            max_km: Number(slab.max_km),
            price: Number(slab.price),
          })),
        },
      },

      include: {
        distance_slabs: true,
      },
    });

    await logActivity(
      admin,
      "UPDATE_SETTING",
      "updated general and delivery settings"
    );

    return NextResponse.json({
      message: "Setting updated",
      data: updated,
    });

  } catch (error) {
    console.error("UPDATE SETTING ERROR:", error);

    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Setting not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server Error" },
      { status: 500 }
    );
  }
}
