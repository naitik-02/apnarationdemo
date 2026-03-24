"use client";

import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "./user";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({
    items: [],
    totalItems: 0,
    totalAmount: 0,
    sellerGroups: [], // Fix #5: guest cart ke liye bhi sellerGroups initialize karo
  });
  const [loading, setLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isAuth } = useUser();
  const [initialized, setInitialized] = useState(false);

  const normalizeAction = (a) => {
    if (a === "increment") return "increase";
    if (a === "decrement") return "decrease";
    return a;
  };

  const getId = (p) => {
    if (!p) return p;
    if (typeof p === "string") return p;
    if (typeof p === "object") return p.id || p; // Fix #3: duplicate p.id hata diya
    return p;
  };

  const recalcTotals = (items = []) =>
    items.reduce(
      (acc, it) => {
        acc.totalItems += it.quantity;
        acc.totalAmount += it.finalPrice * it.quantity;
        return acc;
      },
      { totalItems: 0, totalAmount: 0 }
    );

  // sellerId kabhi number, kabhi string, kabhi undefined ho sakta hai — normalize karo
  const groupBySeller = (items = []) => {
    const groups = {};
    for (const item of items) {
      const key = item.sellerId != null ? String(item.sellerId) : "unknown";
      if (!groups[key]) {
        groups[key] = {
          sellerId: key,
          storeName: item.seller?.storeName || item.storeName || null,
          items: [],
        };
      }
      groups[key].items.push(item);
    }
    return Object.values(groups);
  };

  const getCart = async () => {
    try {
      setCartLoading(true);
      setLoading(true);
      setError(null);

      if (isAuth) {
        const res = await axios.get("/api/User/cart/get/", {
          withCredentials: true,
        });

        let dbCart = res.data.cart || {
          items: [],
          totalItems: 0,
          totalAmount: 0,
          sellerGroups: [],
        };

        const guestCart = JSON.parse(localStorage.getItem("guestCart")) || {
          items: [],
          totalItems: 0,
          totalAmount: 0,
          sellerGroups: [],
        };

        if (guestCart.items.length > 0) {
          const mergeRes = await axios.post(
            "/api/User/cart/merge",
            { cart: guestCart.items },
            { withCredentials: true }
          );

          localStorage.removeItem("guestCart");

          setCart(
            mergeRes.data.cart || {
              items: [],
              totalItems: 0,
              totalAmount: 0,
              sellerGroups: [],
            }
          );
        } else {
          setCart(dbCart);
        }
      } else {
        const guestCart = JSON.parse(localStorage.getItem("guestCart")) || {
          items: [],
          totalItems: 0,
          totalAmount: 0,
          sellerGroups: [],
        };
        guestCart.sellerGroups = groupBySeller(guestCart.items || []);
        setCart(guestCart);
      }
    } catch (err) {
      console.error("Cart fetch error:", err);
      setError(err.response?.data?.message || "Failed to fetch cart");
      setCart({
        items: [],
        totalItems: 0,
        totalAmount: 0,
        sellerGroups: [],
      });
    } finally {
      setLoading(false);
      setCartLoading(false);
      setInitialized(true);
    }
  };

  const addToCart = async ({ product, unit }) => {
    try {
      setLoading(true);

      if (isAuth) {
        // Fix #2: getCart() ki jagah directly response se cart set karo
        const res = await axios.post(
          "/api/User/cart/add",
          {
            productId: product.id,
            unit,
            image: product.images?.[0] ?? null, // Fix #4: safe optional chaining
            title: product.title,
            sellerId: product.sellerId,
          },
          { withCredentials: true }
        );
        setCart(res.data.cart);
      } else {
        let cartLS = JSON.parse(localStorage.getItem("guestCart")) || {
          items: [],
          totalItems: 0,
          totalAmount: 0,
          sellerGroups: [],
        };

        const unitDetails = product.units.find((u) => u.unit === unit);
        const price = unitDetails.price;
        const finalPrice = unitDetails.finalPrice;
        const index = cartLS.items.findIndex(
          (item) => item.productId === product.id && item.unit === unit
        );

        if (index > -1) {
          cartLS.items[index].quantity += 1;
        } else {
          cartLS.items.push({
            productId: product.id,
            title: product.title,
            image: product.images?.[0] ?? null,
            sellerId: product.sellerId != null ? String(product.sellerId) : "unknown",
            // storeName save karo — login ke baad bhi guest history mein store name dikhega
            storeName: product.storeName || product.seller?.storeName || null,
            unit,
            price,
            finalPrice,
            quantity: 1,
          });
        }

        const { totalItems, totalAmount } = recalcTotals(cartLS.items);
        cartLS.totalItems = totalItems;
        cartLS.totalAmount = totalAmount;
        cartLS.sellerGroups = groupBySeller(cartLS.items); // Fix #5

        localStorage.setItem("guestCart", JSON.stringify(cartLS));
        setCart(cartLS);
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      setError("Failed to add item to cart");
    } finally {
      setLoading(false);
    }
  };

  const updateCartItem = async (productId, unit, action, sellerId) => {
    try {
      setLoading(true);
      const pid = getId(productId);
      const act = normalizeAction(action);

      if (isAuth) {
        // Fix #2: getCart() ki jagah directly response se cart set karo
        const res = await axios.put(
          "/api/User/cart/update",
          { productId: pid, unit, action: act, sellerId },
          { withCredentials: true }
        );
        setCart(res.data.cart);
      } else {
        let cartLS = JSON.parse(localStorage.getItem("guestCart")) || {
          items: [],
          totalItems: 0,
          totalAmount: 0,
          sellerGroups: [],
        };

        const idx = cartLS.items.findIndex(
          (it) => getId(it.productId) === pid && it.unit === unit
        );

        if (idx === -1) return;

        const item = cartLS.items[idx];

        if (act === "increase") {
          item.quantity += 1;
        } else if (act === "decrease") {
          item.quantity -= 1;
          if (item.quantity <= 0) {
            cartLS.items.splice(idx, 1);
          }
        }

        const { totalItems, totalAmount } = recalcTotals(cartLS.items);
        cartLS.totalItems = totalItems;
        cartLS.totalAmount = totalAmount;
        cartLS.sellerGroups = groupBySeller(cartLS.items); // Fix #5

        localStorage.setItem("guestCart", JSON.stringify(cartLS));
        setCart(cartLS);
      }
    } catch (error) {
      console.error("Update cart error:", error);
      setError("Failed to update cart item");
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId, unit, sellerId) => {
    try {
      setLoading(true);

      if (isAuth) {
        // Fix #2: getCart() ki jagah directly response se cart set karo
        const res = await axios.delete("/api/User/cart/remove", {
          withCredentials: true,
          data: { productId, unit, sellerId },
        });
        setCart(res.data.cart);
      } else {
        let cartLS = JSON.parse(localStorage.getItem("guestCart")) || {
          items: [],
          totalItems: 0,
          totalAmount: 0,
          sellerGroups: [],
        };

        const index = cartLS.items.findIndex(
          (item) => item.productId === productId && item.unit === unit
        );

        if (index > -1) {
          cartLS.items.splice(index, 1);

          const { totalItems, totalAmount } = recalcTotals(cartLS.items);
          cartLS.totalItems = totalItems;
          cartLS.totalAmount = totalAmount;
          cartLS.sellerGroups = groupBySeller(cartLS.items); // Fix #5

          localStorage.setItem("guestCart", JSON.stringify(cartLS));
          setCart(cartLS);
        }
      }
    } catch (error) {
      console.error("Remove from cart error:", error);
      setError("Failed to remove item from cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCart();
  }, [isAuth]);

  return (
    <CartContext.Provider
      value={{
        cart,
        totalItems: cart?.totalItems || 0,
        totalAmount: cart?.totalAmount || 0,
        sellerGroups: cart?.sellerGroups || [], 
        loading,
        error,
        getCart,
        addToCart,
        updateCartItem,
        removeFromCart,
        cartLoading,
        initialized,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};