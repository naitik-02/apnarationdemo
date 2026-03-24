<<<<<<< HEAD
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
=======
🚀 ApnaRation – Full Project Description
🧾 Overview

ApnaRation ek modern quick-commerce (q-commerce) web application hai, jo users ko nearby sellers se daily essentials (jaise groceries, vegetables, ration items) instantly discover aur order karne ki facility deta hai.

Ye platform specially design kiya gaya hai local sellers ko empower karne ke liye, jahan users apne nearby shops se connect kar sakte hain — bilkul Blinkit / Zepto jaisa experience.

🎯 Problem Statement

Traditional grocery shopping me:

Nearby sellers discover karna mushkil hota hai
Products organized way me nahi milte
Delivery aur ordering system manual hota hai

👉 ApnaRation in problems ko solve karta hai by:

Structured product catalog
Seller-based system
Real-time product browsing
Smooth user experience
⚙️ Core Features
🛍️ User Features
📌 Category & Subcategory based browsing
URL structure: /category/vegetables/spinach
🔍 Product listing with pagination & infinite scroll
🧠 Recently viewed products tracking
🏪 Seller-based product display (nearby sellers concept)
🔐 OTP-based login system (secure & simple)
🛠️ Admin Features
📦 Product management (Create / Edit / Delete)
🗂️ Category & Subcategory management (separate schema)
🖼️ Image upload support
✏️ Markdown-based product description editor
📊 Dashboard with pagination & search
📬 Contact messages management
💳 Payment System (WooCommerce Inspired)
Cash on Delivery (COD)
Direct Bank Transfer (with full bank details)
Check Payments
👉 Fully configurable from admin panel
📧 Email System
Custom email templates
Admin-controlled notification system
Dynamic email content handling
🧱 Tech Stack
💻 Frontend
Next.js (App Router based architecture)
React.js
Tailwind CSS
Responsive & modern UI design
🧠 Backend
Next.js API routes (full-stack in one project)
Node.js logic handling
🗄️ Database
MySQL (Railway hosted)
Prisma ORM
Schema-based modeling
Relations (Product, Category, Seller, Cart, etc.)
☁️ Deployment
Vercel (Frontend + Backend)
Railway (Database)
🧩 Advanced Functionalities
🔗 Clean SEO-Friendly URLs
/category/[category]/[subcategory]
Dynamic routing with slug system
⚡ Performance Optimization
Infinite scrolling
API call optimization
Avoid unnecessary re-renders
🧠 State & Logic Handling
Smart API fetching logic
Append vs replace data handling
Edge cases like:
No products but still API call
Scroll-based redundant calls
🏪 Seller System
Each product linked to seller
Seller slug support (SEO + clean URLs)
Fallback handling (Store #ID)
🧪 Real-World Challenges Solved
Prisma schema migrations on live server
Handling production DB updates
Managing state bugs in infinite scroll
Fixing hydration & routing errors in Next.js
Deploying full-stack app (Next + DB)