"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/(delivery)/Delivery-sidebar";
import Header from "@/components/(delivery)/Delivery-header";

export default function DeliveryShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "unset";
    return () => (document.body.style.overflow = "unset");
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen relative bg-gray-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white z-50 lg:hidden
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <Sidebar closeSidebar={() => setSidebarOpen(false)} isMobile={true} />
      </aside>

      <aside className="hidden lg:block fixed top-0 left-0 h-full w-64 bg-white z-30 border-r border-gray-200">
        <Sidebar isMobile={false} />
      </aside>

      <div className="flex flex-col min-h-screen lg:ml-64">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          isSidebarOpen={sidebarOpen}
        />
        <main className="flex-1 w-full">{children}</main>
      </div>
    </div>
  );
}
