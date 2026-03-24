import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  PlusCircle,
  Layers,
  Tag,
  User,
  Users2,
  Box,
  Package2,
  Settings2,
  TagsIcon,
  LucideMoveDiagonal2,
  ShoppingBagIcon,
  MailCheck,
} from "lucide-react";

export const menuItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/admin",
    permission: "view_dashboard",
  },

  {
    id: "posts",
    label: "Posts",
    icon: ShoppingCart,
    permission: "view_posts",
    subItems: [
      {
        label: "All",
        href: "/admin/post/all",
        icon: Package,
        permission: "view_posts",
      },
      {
        label: "Add",
        href: "/admin/post/add",
        icon: PlusCircle,
        permission: "create_posts",
      },
      {
        label: "Categories",
        href: "/admin/post/categories",
        icon: Layers,
        permission: "manage_post_categories",
      },
      {
        label: "Tags",
        href: "/admin/post/tags",
        icon: TagsIcon,
        permission: "manage_post_tags",
      },
    ],
  },
  {
    id: "pages",
    label: "pages",
    icon: ShoppingCart,
    permission: "handle_page",
    subItems: [
      {
        label: "All",
        href: "/admin/page/all",
        icon: Package,
        permission: "view_pages",
      },
      {
        label: "Add",
        href: "/admin/page/add",
        icon: PlusCircle,
        permission: "create_pages",
      },
    ],
  },

  {
    id: "ecommerce",
    label: "Products",
    icon: ShoppingCart,
    permission: "view_products",
    subItems: [
      {
        label: "All Products",
        href: "/admin/product/all",
        icon: Package,
        permission: "view_products",
      },
      {
        label: "Add Products",
        href: "/admin/product/add",
        icon: PlusCircle,
        permission: "create_products",
      },
      {
        label: "Categories",
        href: "/admin/product/categories",
        icon: Layers,
        permission: "manage_product_categories",
      },
      {
        label: "Brands",
        href: "/admin/product/brands",
        icon: Tag,
        permission: "manage_brands",
      },
      {
        label: "Attribute",
        href: "/admin/product/attribute",
        icon: Tag,
        permission: "manage_attributes",
      },
      {
        label: "Tags",
        href: "/admin/product/tags",
        icon: Tag,
        permission: "manage_product_tags",
      },
      {
        label: "Reviews",
        href: "/admin/product/reviews",
        icon: Tag,
        permission: "manage_reviews",
      },
    ],
  },

  {
    id: "cms",
    label: "CMS",
    icon: Package2,
    permission: "view_cms",
    subItems: [
      {
        label: "Hero",
        href: "/admin/cms/hero",
        icon: Layers,
        permission: "update_cms_hero",
      },
      {
        label: "Top-Categories",
        href: "/admin/cms/top-category",
        icon: Layers,
        permission: "update_cms_top_categories",
      },
      {
        label: "Footer",
        href: "/admin/cms/footer",
        icon: Layers,
      },
    ],
  },

  {
    id: "setting",
    label: "Setting",
    icon: Settings2,
    permission: "manage_general_settings",
    subItems: [
      {
        label: "General",
        href: "/admin/setting/general",
        icon: Layers,
        permission: "manage_general_settings",
      },
      {
        label: "Media",
        href: "/admin/setting/media",
        icon: LucideMoveDiagonal2,
        permission: "manage_media_settings",
      },
      {
        label: "Permalinks",
        href: "/admin/setting/permalink",
        icon: LucideMoveDiagonal2,
        permission: "manage_permalink_settings",
      },
    ],
  },

  // Users
  {
    id: "users",
    label: "Users",
    icon: User,
    permission: "view_users",
    subItems: [
      {
        label: "All",
        href: "/admin/users/all",
        icon: Users2,
        permission: "view_users",
      },
      {
        label: "Add New",
        href: "/admin/users/add",
        icon: Users2,
        permission: "create_users",
      },
    ],
  },
  {
    id: "seller",
    label: "Seller",
    icon: User,
    href: "/admin/sellers",
    permission: "manage_sellers",
  },
  {
    id: "delivery",
    label: "Delivery",
    icon: User,
    href: "/admin/delivery",
    permission: "manage_sellers",
  },

  // Orders
  // {
  //   id: "orders",
  //   label: "Orders",
  //   icon: Box,
  //   href: "/admin/orders",
  //   permission: "view_orders",
  // },

  // E-Commerce Settings
  {
    id: "e-commerce",
    label: "E-Commerce",
    icon: ShoppingBagIcon,
    permission: "manage_ecommerce_general",
    subItems: [
      {
        label: "General",
        href: "/admin/e-commerce/general",
        icon: Layers,
        permission: "manage_ecommerce_general",
      },
      {
        label: "Country",
        href: "/admin/e-commerce/country",
        icon: Layers,
      },
      {
        label: "State",
        href: "/admin/e-commerce/state",
        icon: Layers,
      },
      {
        label: "District",
        href: "/admin/e-commerce/district",
        icon: Layers,
      },
      {
        label: "Post-Office",
        href: "/admin/e-commerce/postoffice",
        icon: Layers,
      },
      {
        label: "Pincode",
        href: "/admin/e-commerce/pincode",
        icon: Layers,
      },
      {
        label: "Products",
        href: "/admin/e-commerce/products",
        icon: LucideMoveDiagonal2,
        permission: "manage_ecommerce_products",
      },
      {
        label: "Payment",
        href: "/admin/e-commerce/payment",
        icon: LucideMoveDiagonal2,
        permission: "manage_payments",
      },
      {
        label: "Email",
        href: "/admin/e-commerce/email",
        icon: MailCheck,
        permission: "manage_email_settings",
      },
      {
        label: "Account & Privacy",
        href: "/admin/e-commerce/account-privacy",
        icon: MailCheck,
        permission: "manage_account_privacy",
      },
      {
        label: "Visibility",
        href: "/admin/e-commerce/visibility",
        icon: MailCheck,
        permission: "manage_visibility",
      },
    ],
  },

  // Recent Activities
  {
    id: "activity",
    label: "Recent Activities",
    icon: LayoutDashboard,
    href: "/admin/activity",
    permission: "view_activities",
  },
];
