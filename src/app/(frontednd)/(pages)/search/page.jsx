import React, { Suspense } from "react";
import SearchPage from "@/components/(user)/SearchPage";
import SkeletonCard from "@/components/Skeleton";

export default function Page() {
  return (
    <Suspense   fallback={
        <div className="grid grid-cols-2  sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4">
          {Array.from({ length: 10 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      }>
      <SearchPage />
    </Suspense>
  );
}