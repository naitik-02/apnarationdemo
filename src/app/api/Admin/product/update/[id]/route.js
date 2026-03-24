import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../../middleware/upload";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function PATCH(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!admin.permissions?.split(",").includes("update_products")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
    const { id } = await params;
    const numId = Number(id);
    const formData = await req.formData();
    const title = formData.get("title")?.trim() || "";
    const deliveryTime = formData.get("deliveryTime")?.trim() || null;
    const stock = Number(formData.get("stock")?.trim()) || 0;
    const slug = formData.get("slug")?.trim() || "";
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
    const tag = tagRaw ? tagRaw.split(",").map((t) => t.trim()) : [];

    const returnable =
      formData.get("returnPolicy[returnable]")?.trim() === "true";

    const returnNotes =
      formData.get("returnPolicy[notes]")?.trim() || "No Return Policy";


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

    /* -------------------- Images -------------------- */

    const uploadedImages = formData.getAll("images");
    const existingImages = formData.getAll("existingImages");

    const newImageUrls = [];

    for (const image of uploadedImages) {
      if (typeof image === "object" && image.name) {
        const uploaded = await uploadFile(image);
        newImageUrls.push(uploaded.url);
      }
    }

    const finalImages = [...existingImages, ...newImageUrls];


    const updatedProduct = await prisma.product.update({
      where: { id: numId },
      data: {
        title,
        slug,
        shelfLife,
        deliveryTime,
        fssaiLicense,
        countryOfOrigin,
        description,
        features,
        isTrending,
        isSuperSaver,
        isNewLaunch,
        isBestSeller,
        tag,
        stock,
        categoryId,
        subcategoryId,
        brandId,
        returnable,
        returnNotes,
        images: finalImages,
        units: {
          deleteMany: {},
          create: units,
        },
      },
      include: {
        units: true,
      },
    });

    await logActivity(admin, "UPDATE_PRODUCT", `updated product: ${id}`);

    return NextResponse.json(
      {
        message: "Product updated successfully",
        product: updatedProduct,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Product update error:", error);

    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}