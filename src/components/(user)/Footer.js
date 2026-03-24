import { getFooterData } from "@/lib/api";
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Heart,
  ChevronRight,
  Award,
} from "lucide-react";
import { FaYoutube } from "react-icons/fa";
import Link from "next/link";

const DynamicFooter = async () => {
  const footerData = await getFooterData();

  if (!footerData) {
    return null;
  }

  const {
    section1 = {},
    section2 = {},
    section3 = {},
    section4 = {},
  } = footerData;

  const getSocialIcon = (platform) => {
    const p = platform?.toLowerCase().trim() || "";
    if (p === "facebook" || p.includes("facebook")) return Facebook;
    if (p === "x" || p === "twitter" || p.includes("twitter")) return Twitter;
    if (p === "instagram" || p.includes("instagram")) return Instagram;
    if (p === "linkedin" || p.includes("linkedin")) return Linkedin;
    if (p === "youtube" || p.includes("youtube")) return FaYoutube;
    return null;
  };

  const activeSocials =
    section2?.isActive && section2?.socials
      ? section2.socials.filter((s) => s.isActive)
      : [];

  const socialIconLinks = activeSocials.filter(
    (s) => getSocialIcon(s.platform) !== null,
  );
  const plainQuickLinks = activeSocials.filter(
    (s) => getSocialIcon(s.platform) === null,
  );

  const activeCategories =
    section3?.isActive && section3?.categories
      ? section3.categories
          .filter((c) => c.isActive)
          .sort((a, b) => a.order - b.order)
      : [];

  const activeAppDownloads =
    section4?.isActive && section4?.appDownloads
      ? section4.appDownloads.filter((a) => a.isActive)
      : [];

  const displayCategories = activeCategories.slice(0, 12);
  const hasMoreCategories = activeCategories.length > 12;

  // Only plain links in columns (no social icon links)
  const quickLinksColumns = [
    plainQuickLinks.slice(0, 6),
    plainQuickLinks.slice(6, 12),
    plainQuickLinks.slice(12, 18),
  ];

  // Filter out empty columns — prevents ghost gaps on mobile
  const activeQuickLinksColumns = quickLinksColumns.filter(
    (col) => col.length > 0,
  );

  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
        {/*
          gap-6 between all grid sections.
          Inside each section every block also uses mb-4 — same rhythm throughout.
        */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">

          {/* ── Section 1 ── */}
          {section1?.isActive && (
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2 mb-4">
                {section1.logo ? (
                  <img
                    src={section1.logo}
                    alt="Logo"
                    className="h-10 w-auto object-contain"
                  />
                ) : (
                  <>
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-green-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Heart className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold bg-gradient-to-r from-orange-600 to-green-600 bg-clip-text text-transparent">
                      Freecart
                    </h3>
                  </>
                )}
              </div>

              {section1.description && (
                <div
                  className="text-gray-600 text-sm mb-4 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: section1.description }}
                />
              )}

              {section1.shortDescription && (
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-green-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium mb-4">
                  <Award className="h-3.5 w-3.5" />
                  {section1.shortDescription}
                </div>
              )}

              {section4?.socialIcons && section4.socialIcons.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-900 mb-3">
                    Follow Us
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {section4.socialIcons.map((social, index) => {
                      const Icon = getSocialIcon(social.platform);
                      if (!Icon) return null;
                      return (
                        <a
                          key={index}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-orange-500 flex items-center justify-center transition-all duration-300 group"
                          title={social.platform}
                        >
                          <Icon className="h-4 w-4 text-gray-600 group-hover:text-white transition-colors" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {socialIconLinks.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-900 mb-3">
                    Connect With Us
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {socialIconLinks.map((social, index) => {
                      const Icon = getSocialIcon(social.platform);
                      return (
                        <a
                          key={index}
                          href={social.url || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-orange-500 flex items-center justify-center transition-all duration-300 group"
                          title={social.platform}
                        >
                          <Icon className="h-4 w-4 text-gray-600 group-hover:text-white transition-colors" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Section 2 — Quick Links ── */}
          {section2?.isActive && plainQuickLinks.length > 0 && (
            <div className="lg:col-span-4">
              <h4 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">
                Quick Links
              </h4>
              {/* Render only non-empty columns — no invisible ghost gaps on mobile */}
              <div
                className={`grid gap-6 ${
                  activeQuickLinksColumns.length === 1
                    ? "grid-cols-1"
                    : "grid-cols-2"
                }`}
              >
                {activeQuickLinksColumns.map((column, colIndex) => (
                  <ul key={colIndex} className="space-y-2.5">
                    {column.map((link, index) => (
                      <li key={index}>
                        <Link
                          href={link.url || "#"}
                          className="group flex items-center gap-1.5 text-gray-600 hover:text-orange-600 transition-colors text-sm"
                        >
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400 group-hover:text-orange-600 group-hover:translate-x-0.5 transition-all" />
                          <span>{link.platform}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          )}

          {/* ── Section 3 — Categories ── */}
          {section3?.isActive && activeCategories.length > 0 && (
            <div className="lg:col-span-4">
              <h4 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">
                Categories
              </h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                {displayCategories.map((category, index) => (
                  <Link
                    key={index}
                    href={category.url || "#"}
                    className="group text-gray-600 hover:text-green-600 transition-colors text-sm flex items-center gap-2"
                  >
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400 group-hover:text-green-600 group-hover:translate-x-0.5 transition-all" />
                    <span className="truncate">{category.title}</span>
                  </Link>
                ))}
              </div>
              {hasMoreCategories && (
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors"
                >
                  View All Categories
                  <ChevronRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Section 4 — Bottom Bar ── */}
      {section4?.isActive && (
        <div className="border-t border-gray-200 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">

            {/* MOBILE: Download App on top, copyright below */}
            <div className="flex flex-col items-center gap-3 md:hidden">
              {activeAppDownloads.length > 0 && (
                <div className="flex items-center gap-3">
                  <span className="text-gray-700 font-medium whitespace-nowrap">
                    Download App
                  </span>
                  <div className="flex items-center gap-2">
                    {activeAppDownloads.map((app, index) => (
                      <a
                        key={index}
                        href={app.url || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={app.platform}
                      >
                        <img
                          src={app.image}
                          alt={app.platform}
                          className="h-10 cursor-pointer hover:opacity-80 transition-opacity"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
              <div className="text-sm text-gray-600 text-center">
                {section4.copyrightText && (
                  <p dangerouslySetInnerHTML={{ __html: section4.copyrightText }} />
                )}
                {section4.text2 && (
                  <p className="mt-1" dangerouslySetInnerHTML={{ __html: section4.text2 }} />
                )}
              </div>
            </div>

            {/* DESKTOP: copyright left, download right */}
            <div className="hidden md:flex flex-row justify-between items-center gap-3">
              <div className="text-sm text-gray-600">
                {section4.copyrightText && (
                  <p dangerouslySetInnerHTML={{ __html: section4.copyrightText }} />
                )}
                {section4.text2 && (
                  <p className="mt-1" dangerouslySetInnerHTML={{ __html: section4.text2 }} />
                )}
              </div>
              {activeAppDownloads.length > 0 && (
                <div className="flex items-center gap-3">
                  <span className="text-gray-700 font-medium whitespace-nowrap">
                    Download App
                  </span>
                  <div className="flex items-center gap-2">
                    {activeAppDownloads.map((app, index) => (
                      <a
                        key={index}
                        href={app.url || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={app.platform}
                      >
                        <img
                          src={app.image}
                          alt={app.platform}
                          className="h-10 cursor-pointer hover:opacity-80 transition-opacity"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </footer>
  );
};

export default DynamicFooter;