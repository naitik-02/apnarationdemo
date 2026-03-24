// app/account/layout.jsx
"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Package, Shield, User } from "lucide-react";
import { useUser } from "@/context/user";

const tabs = [
  { href: "/account/address", label: "My Addresses", icon: MapPin },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/privacy", label: "Account Privacy", icon: Shield },
];

const AccountLayout = ({ children }) => {
  const { user } = useUser();
  const pathname = usePathname();
  const normalizedPathname =
    pathname.endsWith("/") && pathname !== "/" ? pathname.slice(0, -1) : pathname;

  const isIndexPage = normalizedPathname === "/account";

  return (
    <div className="min-h-screen mt-4">
      <div className="max-w-5xl mx-auto px-4 py-4">
        <h1 className="text-2xl font-semibold text-gray-800 mb-5">Account</h1>
        <div className="md:hidden">
          <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-sm px-4 py-3 mb-4 shadow-sm">
            <div className="w-9 h-9 rounded-sm bg-gradient-to-br from-green-400 to-orange-400 flex items-center justify-center text-white shrink-0">
              <User size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-800">My Account</p>
              <p className="text-xs text-gray-500 truncate">{user?.phone}</p>
            </div>
          </div>

          {/* Horizontal Tab Bar */}
          <div className="bg-white border border-gray-200 rounded-sm shadow-sm mb-4 overflow-hidden">
            <div className="flex overflow-x-auto scrollbar-hide border-b border-gray-100">
              {tabs.map(({ href, label, icon: Icon }) => {
                const active =
                  normalizedPathname === href ||
                  normalizedPathname.startsWith(href + "/");
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                      active
                        ? "border-green-600 text-green-700 bg-green-50"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <Icon size={15} />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Mobile Content */}
          <div className="bg-white border border-gray-200 rounded-sm shadow-sm p-4">
            {isIndexPage ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-sm bg-gray-100 flex items-center justify-center mx-auto mb-3">
                  <User size={22} className="text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">Select a tab above to view your account details.</p>
              </div>
            ) : (
              React.cloneElement(children, { user })
            )}
          </div>
        </div>

        {/* ── Desktop Layout ── */}
        <div className="hidden md:flex gap-5 items-start">

          {/* Sidebar */}
          <aside className="flex flex-col w-56 shrink-0 bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">
            <div className="px-4 py-4 border-b border-gray-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-sm bg-gradient-to-br from-green-400 to-orange-400 flex items-center justify-center text-white shrink-0">
                <User size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">My Account</p>
                <p className="text-xs text-gray-500 truncate">{user?.phone}</p>
              </div>
            </div>
            <nav className="flex flex-col gap-0.5 p-2">
              {tabs.map(({ href, label, icon: Icon }) => {
                const active =
                  normalizedPathname === href ||
                  normalizedPathname.startsWith(href + "/");
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-sm font-medium transition-colors ${
                      active
                        ? "bg-green-50 text-green-700"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
                    }`}
                  >
                    <Icon size={16} className={active ? "text-green-600" : "text-gray-400"} />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0 bg-white border border-gray-200 rounded-sm shadow-sm p-5">
            {isIndexPage ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-sm bg-gray-100 flex items-center justify-center mx-auto mb-3">
                  <User size={22} className="text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">Select a tab from the left to view your account details.</p>
              </div>
            ) : (
              React.cloneElement(children, { user })
            )}
          </main>
        </div>

      </div>
    </div>
  );
};

export default AccountLayout;