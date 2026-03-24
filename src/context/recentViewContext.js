"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useUser } from "./user";

const RecentViewContext = createContext();

export const RecentViewProvider = ({ children }) => {
  const [recentViews, setRecentViews] = useState([]);

  const { user } = useUser();

  const fetchRecentViews = async () => {
    try {
      if (user) {
        const res = await fetch("/api/User/recent-views", {
          method: "GET",
          credentials: "include",
        });

        const data = await res.json();
        setRecentViews(data?.data || []);
      } else {
        const local = JSON.parse(localStorage.getItem("recentViews")) || [];
        setRecentViews(local);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const addRecentView = async (product, sellerId) => {
    try {
      if (user) {
        await fetch("/api/User/recent-views", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId: product.id,
            sellerId,
          }),
        });
      } else {
        let recent = JSON.parse(localStorage.getItem("recentViews")) || [];

        recent = recent.filter(
          (item) => !(item.id === product.id && item.sellerId === sellerId),
        );

        recent.unshift({
          ...product,
          sellerId,
        });

        if (recent.length > 15) {
          recent = recent.slice(0, 15);
        }

        localStorage.setItem("recentViews", JSON.stringify(recent));
        setRecentViews(recent);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const syncRecentViews = async () => {
    if (!user) return;

    const local = JSON.parse(localStorage.getItem("recentViews")) || [];

    for (let item of local) {
      await fetch("/api/recent-view/add", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: item.productId,
          sellerId: item.sellerId,
        }),
      });
    }

    localStorage.removeItem("recentViews");
  };

  return (
    <RecentViewContext.Provider
      value={{
        recentViews,
        addRecentView,
        fetchRecentViews,
        syncRecentViews,
      }}
    >
      {children}
    </RecentViewContext.Provider>
  );
};

export const useRecentView = () => useContext(RecentViewContext);
