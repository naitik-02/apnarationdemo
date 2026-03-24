import { NextResponse } from "next/server";
import  prisma  from "../../../../../../lib/prisma.js"; 
import uploadFile from "../../../../../../../middleware/upload";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("manage_general_settings")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const formData = await req.formData();

    const title = formData.get("title");

    const open = Number(formData.get("openTime"));
    const close = Number(formData.get("closeTime"));

    const storeStatus = formData.get("storeStatus");

    const logo = formData.get("logo");

    const freeDeliveryThreshold = Number(
      formData.get("free_delivery_threshold"),
    );

    const platformFee = Number(formData.get("platform_fee"));

    const defaultDeliveryCharge = Number(
      formData.get("default_delivery_charge"),
    );

    const distanceSlabs = JSON.parse(
      formData.get("distance_slabs") || "[]",
    );

    let logoUrl = "";

    if (logo && typeof logo === "object") {
      const uploaded = await uploadFile(logo);
      logoUrl = uploaded.url;
    }

    // ✅ Prisma Create
    const created = await prisma.setting.create({
      data: {
        title,

        logo: logoUrl,

        storeStatus: storeStatus || "open",

        open_time: open,
        close_time: close,

        free_delivery_threshold: freeDeliveryThreshold,
        platform_fee: platformFee,
        default_delivery_charge: defaultDeliveryCharge,

        // ✅ Nested distance slabs
        distance_slabs: {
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
      "ADD_SETTING",
      `added setting with delivery rules`,
    );

    return NextResponse.json(
      { message: "Setting created", data: created },
      { status: 201 },
    );
  } catch (error) {
    console.error("ADD SETTING ERROR:", error);
    return NextResponse.json({ message: "Server Error" }, { status: 500 });
  }
}
