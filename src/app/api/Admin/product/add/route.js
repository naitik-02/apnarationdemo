import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../middleware/upload";
import CheckAuth from "../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions?.split(",").includes("create_products")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const formData = await req.formData();

    const title = formData.get("title")?.trim() || "";
    const slug = formData.get("slug")?.trim() || "";
    const deliveryTime = formData.get("deliveryTime")?.trim() || null;
    const stock = Number(formData.get("stock")?.trim()) || 10;
    const shelfLife = formData.get("shelfLife")?.trim() || "";
    const fssaiLicense = formData.get("fssaiLicense")?.trim() || "";
    const countryOfOrigin = formData.get("countryOfOrigin")?.trim() || "";

    const isTrending = formData.get("isTrending") === "true";
    const isBestSeller = formData.get("isBestSeller") === "true";
    const isNewLaunch = formData.get("isNewLaunch") === "true";
    const isSuperSaver = formData.get("isSuperSaver") === "true";

    const categoryId = Number(formData.get("category"));
    const subcategoryId = Number(formData.get("subcategory"));
    const brandId = Number(formData.get("brand"));

    const description = formData.get("description")?.trim() || "";
    const features = formData.get("features")?.trim() || "";

    const tagRaw = formData.get("tag")?.trim();
    const tag = tagRaw ? tagRaw.split(",").map(t => t.trim()) : [];

    const returnable = formData.get("returnable") === "true";
    const returnNotes =
      formData.get("returnNotes")?.trim() || "No Return Policy";

    const units = [];
    let i = 0;

    while (formData.get(`units[${i}][unit]`)) {
      units.push({
        unit: formData.get(`units[${i}][unit]`)?.trim() || "",
        price: parseFloat(formData.get(`units[${i}][price]`)) || 0,
        discount: parseFloat(formData.get(`units[${i}][discount]`)) || 0,
        finalPrice: parseFloat(formData.get(`units[${i}][finalPrice]`)) || 0,
      });
      i++;
    }

    const images = formData.getAll("images");
    const imageUrls = [];

    for (const image of images) {
      if (typeof image === "object") {
        const uploaded = await uploadFile(image);
        imageUrls.push(uploaded.url);
      }
    }

    const newProduct = await prisma.product.create({
      data: {
        title,
        slug,
        shelfLife,
        fssaiLicense,
        countryOfOrigin,
        deliveryTime,
        description,
        features,
        stock,
        categoryId,
        subcategoryId,
        brandId,
        isTrending,
        isBestSeller,
        isNewLaunch,
        isSuperSaver,
        tag,
        images: imageUrls,
        returnable,
        returnNotes,
        units: {
          create: units,
        },
      },
      include: {
        units: true,
      },
    });

    await logActivity(admin, "PRODUCT_ADDED", `product added: ${title}`);
    return NextResponse.json(
      {
        message: "Product created successfully",
        product: newProduct,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Product creation error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
