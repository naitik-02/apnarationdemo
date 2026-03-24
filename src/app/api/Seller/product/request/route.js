import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../middleware/upload";
import CheckSellerAuth from "../../../../../../middleware/sellerIsAuth";

export async function POST(req) {
  try {
    const token = req.cookies.get("sellerToken")?.value;
    const seller = await CheckSellerAuth(token);

    if (!seller) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const formdata = await req.formData();

    const title = formdata.get("title")?.trim();
    const description = formdata.get("description") || "";

    const images = formdata.getAll("images");

    if (!title) {
      return NextResponse.json(
        { message: "Title is required" },
        { status: 400 },
      );
    }

    const imageUrls = await Promise.all(
      images.map(async (image) => {
        if (image && typeof image === "object") {
          const uploaded = await uploadFile(image);
          return uploaded?.url || null;
        }
      }),
    );

    const validImages = imageUrls.filter(Boolean);

    const request = await prisma.sellerProductRequest.create({
      data: {
        title,
        description,
        images: validImages,
        sellerId: Number(seller.id),
      },
    });

    return NextResponse.json(
      {
        message: "Product request submitted successfully",
        request,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Product Request POST error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 },
    );
  }
}
