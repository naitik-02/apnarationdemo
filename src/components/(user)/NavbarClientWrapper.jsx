"use client";
import { useState } from "react";
import Navbar from "@/components/(user)/Navbar";
import MiniCheckout from "@/components/(user)/MiniCheckout";
import { useCart } from "@/context/cart";
import { useRouter } from "next/navigation";
import BottomCartBar from "./Bottomcartbar";

export default function NavbarClientWrapper() {
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  const { cart, updateCartItem, removeFromCart } = useCart();
  const router = useRouter();

  return (
    <>
      <Navbar onCartClick={() => setIsMiniCartOpen(true)} />

      <MiniCheckout
        isOpen={isMiniCartOpen}
        onClose={() => setIsMiniCartOpen(false)}
        cart={cart}
        updateCartItem={updateCartItem}
        removeFromCart={removeFromCart}
        onProceedToCheckout={() => router.push("/checkout")}
        onProceedToLogin={() => router.push("/auth/login")}
      />
      <BottomCartBar onOpenCart={() => setIsMiniCartOpen(true)} />
    </>
  );
}
