"use client";
import React, { useEffect, useState } from "react";
import Allcategories from "@/components/(user)/Allcategories";
import Category from "@/components/(user)/Category";
import HomeHero from "@/components/(user)/HomeHero";
import BusinessPromotion from "@/components/(user)/BusinessPromotion";
import Sellers from "@/components/(user)/Sellers";

const Homepage = ({ data }) => {
  return (
    <div className="max-w-7xl mx-auto flex flex-col">
      <BusinessPromotion />
      {data?.sliders?.length > 0 && <HomeHero sliders={data.sliders} />}
      {data?.categories?.length > 0 && (
        <Allcategories topCategories={data.categories} />
      )}
      {data?.sellers?.length > 0 ? (
        <Sellers sellers={data.sellers} />
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl">🏪</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            No sellers available in your area at the moment
          </h3>
          <p className="text-sm text-gray-500">
            👉 Want to grow your business?{" "}
            <a
              href="/auth/seller-register/"
              className="text-blue-600 font-medium underline hover:text-blue-800"
            >
              List your shop with us today!
            </a>
            
          </p>
          <p className="text-sm text-gray-500">
           👉 For more information, please contact us at 
            <a
        href="tel:9718925775"
        className="font-bold text-green-600 hover:underline"
      >
       {" "}9718925775
      </a>
            
          </p>
        </div>
      )}
      {data?.categories?.length > 0 && (
        <Category
          topCategories={data?.categories || []}
          catOneProducts={data?.catOneProducts || []}
          catTwoProducts={data?.catTwoProducts || []}
          catThreeProducts={data?.catThreeProducts || []}
          catFourProducts={data?.catFourProducts || []}
          catFiveProducts={data?.catFiveProducts || []}
          catSixProducts={data?.catSixProducts || []}
        />
      )}
    </div>
  );
};

export default Homepage;
