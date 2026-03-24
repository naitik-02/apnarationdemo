"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingBag,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react";

const sellerMenuItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/seller/",
    icon: LayoutDashboard,
  },
  {
    id: "orders",
    label: "Orders",
    href: "/seller/orders",
    icon: ShoppingBag,
  },
  {
    id: "complaints",
    label: "Complaints",
    href: "/seller/complaints",
    icon: ShoppingBag,
  },
  {
    id: "myproducts",
    label: "My-Products",
    href: "/seller/my-products",
    icon: ShoppingBag,
  },
  {
    id: "products",
    label: "Products",
    href: "/seller/products",
    icon: ShoppingBag,
  },
  {
    id: "request",
    label: "Request-product",
    href: "/seller/request-form",
    icon: ShoppingBag,
  },
];

const Sidebar = ({ closeSidebar, isMobile = false }) => {
  const pathname = usePathname();
  const [openSubMenu, setOpenSubMenu] = useState(null);

  const normalize = (path) => path.replace(/\/$/, "");
  const isActive = (href) => normalize(pathname) === normalize(href);

  const handleLinkClick = () => {
    if (isMobile && closeSidebar) {
      closeSidebar();
    }
  };

  return (
    <div className="w-full h-full bg-white flex flex-col shadow-lg border-r border-gray-200">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800">
          Seller Panel
        </h2>
        {/* Mobile Close Button */}
        {isMobile && closeSidebar && (
          <button
            onClick={closeSidebar}
            className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 sm:p-4 overflow-y-auto">
        <ul className="space-y-1 sm:space-y-2">
          {sellerMenuItems.map((item) => {
            const Icon = item.icon;
            const isOpen = openSubMenu === item.id;

            if (item.subItems) {
              const isAnySubItemActive = item.subItems.some((sub) =>
                isActive(sub.href)
              );

              return (
                <li key={item.id}>
                  <button
                    onClick={() => setOpenSubMenu(isOpen ? null : item.id)}
                    className={`w-full flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-left transition-all duration-200 group ${
                      isAnySubItemActive || isOpen
                        ? "bg-blue-50 text-blue-600 border border-blue-200"
                        : "hover:bg-gray-50 text-gray-700 hover:text-gray-900"
                    }`}
                  >
                    <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 ${
                          isAnySubItemActive || isOpen
                            ? "text-blue-600"
                            : "text-gray-500 group-hover:text-gray-700"
                        }`}
                      />
                      <span className="font-medium text-sm truncate">
                        {item.label}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 flex-shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 flex-shrink-0" />
                    )}
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <ul className="mt-2 ml-3 sm:ml-4 space-y-1 border-l-2 border-gray-100 pl-3 sm:pl-4">
                      {item.subItems.map((sub) => {
                        const SubIcon = sub.icon;
                        const active = isActive(sub.href);
                        return (
                          <li key={sub.href}>
                            <Link
                              href={sub.href}
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-2 sm:space-x-3 px-2 sm:px-3 py-2 sm:py-2.5 rounded-md text-sm transition-all duration-200 group min-w-0 ${
                                active
                                  ? "bg-blue-100 text-blue-700 border-l-2 border-blue-500 font-medium"
                                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                              }`}
                            >
                              <SubIcon
                                className={`w-4 h-4 flex-shrink-0 ${
                                  active
                                    ? "text-blue-600"
                                    : "text-gray-400 group-hover:text-gray-600"
                                }`}
                              />
                              <span className="truncate">{sub.label}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              );
            }

            const active = isActive(item.href);
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={handleLinkClick}
                  className={`flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-sm transition-all duration-200 group min-w-0 ${
                    active
                      ? "bg-blue-50 text-blue-600 border border-blue-200 font-medium"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 ${
                      active
                        ? "text-blue-600"
                        : "text-gray-500 group-hover:text-gray-700"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-3 sm:p-4 border-t border-gray-100 text-xs text-gray-500 text-center">
        © 2024 Seller Panel
      </div>
    </div>
  );
};

export default Sidebar;