const PROJECT_URL = process.env.NEXT_PUBLIC_SERVER || "http://localhost:3001";
import { cookies } from "next/headers";


export const getFooterData = async () => {
  try {
    const res = await fetch(`${PROJECT_URL}/api/User/footer`);

    if (!res.ok) {
      return null;
    }
    const text = await res.text();
    if (text.startsWith("<")) {
      console.error("HTML returned instead of JSON");
      return null;
    }

    const json = JSON.parse(text);

    return json?.data || [];
  } catch (error) {
    console.error("Footer API Error:", error.message);
    return null;
  }
};


export const getHomeData = async (latitude,longitude, radius = 1000) => {
  try {
    const res = await fetch(`${PROJECT_URL}/api/User/home`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        latitude,
        longitude,
        radius,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("Home API Status:", res.status);
      return null;
    }

    const text = await res.text();

    if (text.startsWith("<")) {
      console.error("Home API returned HTML instead of JSON");
      return null;
    }

    return JSON.parse(text);

  } catch (error) {
    console.error("Home API Error:", error.message);
    return null;
  }
};

export const getCategories = async () => {
  try {
    const res = await fetch(`${PROJECT_URL}/api/User/category/`);

    if (!res.ok) {
      console.error("Category API Status:", res.status);
      return null;
    }

    const text = await res.text();

    if (text.startsWith("<")) {
      console.error("Category API returned HTML");
      return null;
    }

    return JSON.parse(text) || null;
  } catch (error) {
    console.error("Category API Error:", error.message);
    return null;
  }
};

export const getSubCategories = async () => {
  try {
    const res = await fetch(`${PROJECT_URL}/api/User/subcategory/`);

    if (!res.ok) {
      console.error("Subcategory API Status:", res.status);
      return null;
    }

    const text = await res.text();

    if (text.startsWith("<")) {
      console.error("Subcategory API returned HTML");
      return null;
    }

    return JSON.parse(text) || null;
  } catch (error) {
    console.error("Subcategory API Error:", error.message);
    return null;
  }
};

export const removeSellerProduct = async (productId) => {
  try {
    const res = await fetch(`/api/Seller/product`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ productId }),
    });

    if (!res.ok) {
      console.error("Remove Seller Product API Status:", res.status);
      return null;
    }

    const text = await res.text();

    if (text.startsWith("<")) {
      console.error("Remove Seller Product API returned HTML");
      return null;
    }

    return JSON.parse(text) || null;
  } catch (error) {
    console.error("Remove Seller Product API Error:", error.message);
    return null;
  }
};

export const addSellerProducts = async (productIds) => {
  try {
    const res = await fetch(`/api/Seller/product`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ productIds }),
    });

    if (!res.ok) {
      console.error("Add Seller Products API Status:", res.status);
      return null;
    }

    const text = await res.text();

    if (text.startsWith("<")) {
      console.error("Add Seller Products API returned HTML");
      return null;
    }

    return JSON.parse(text) || null;
  } catch (error) {
    console.error("Add Seller Products API Error:", error.message);
    return null;
  }
};

export const getSellerProducts = async ({
  category,
  search,
  page = 1,
  limit = 10,
}) => {
  try {
    const queryParams = new URLSearchParams();
    if (category) queryParams.append("category", category);
    if (search) queryParams.append("search", search);
    queryParams.append("page", page);
    queryParams.append("limit", limit);
    const res = await fetch(`/api/Seller/product?${queryParams.toString()}`, {
      credentials: "include",
    });
    const json = await res.json();
    return {
      products: json?.products || [],
      pagination: json?.pagination || {},
    };
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const getProducts = async ({
  category,
  search,
  subcategory,
  brand,
  status = "active",
  page = 1,
  limit = 10,
}) => {
  try {
    const queryParams = new URLSearchParams();

    if (category) queryParams.append("category", category);
    if (brand) queryParams.append("brand", brand);
    if (status) queryParams.append("status", status);
    if (subcategory) queryParams.append("subcategory", subcategory);
    if (search) queryParams.append("search", search);

    queryParams.append("page", page);
    queryParams.append("limit", limit);

    const res = await fetch(
      `/api/Seller/product/all?${queryParams.toString()}`,
      {
        credentials: "include",
      },
    );

    if (!res.ok) {
      console.error("Seller Available Products API Status:", res.status);
      return null;
    }

    const text = await res.text();

    if (text.startsWith("<")) {
      console.error("Seller Products API returned HTML");
      return null;
    }

    const json = JSON.parse(text);

    return {
      products: json?.products || [],
      pagination: json?.pagination || {},
    };
  } catch (error) {
    console.error("Seller Products API Error:", error.message);
    return null;
  }
};



export async function getNearbySellers(radius = 1000) {
  try {

      const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();

    const res = await fetch("http://localhost:3001/api/User/sellers", {
      method: "POST",
      headers: {
        Cookie: cookieHeader, 
      },
       body: JSON.stringify({ radius }),

      cache: "no-store",
    });

    return res.json();
  } catch (error) {
    return { sellers: [] };
  }
}