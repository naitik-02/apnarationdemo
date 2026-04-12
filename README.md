---
# ApnaRation – Scalable Quick Commerce Platform

![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black)
![React](https://img.shields.io/badge/React-Frontend-blue)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748)
![MySQL](https://img.shields.io/badge/MySQL-Database-orange)
![Vercel](https://img.shields.io/badge/Deployment-Vercel-black)
![License](https://img.shields.io/badge/License-MIT-green)

---

## Project Summary

**ApnaRation** is a **production-ready quick-commerce platform** enabling users to discover and order daily essentials from nearby sellers in real time.

Designed with **scalability, performance, and real-world deployment challenges in mind**, the system follows a **full-stack architecture using Next.js App Router**, integrated with a relational database and optimized APIs.

---

## 🎯 Key Highlights

* 🚀 Built a **full-stack scalable marketplace** using Next.js (App Router)
* 🏪 Designed a **seller-based architecture** for local commerce enablement
* ⚡ Implemented **infinite scroll with optimized API fetching**
* 🔐 Developed **OTP-based authentication system**
* 🧠 Solved **complex state management issues in real-time UI**
* 🗄️ Managed **production database migrations using Prisma**
* 🌐 Deployed complete system on **Vercel + Railway**
* 📈 Designed **SEO-friendly dynamic routing system**

---

## 🏗️ System Architecture

### 🔹 High-Level Architecture

```
                ┌──────────────────────────────┐
                │          Client (Browser)     │
                │   React + Next.js Frontend    │
                └──────────────┬───────────────┘
                               │
                               ▼
                ┌──────────────────────────────┐
                │     Next.js App Router        │
                │  (Frontend + API Routes)      │
                └──────────────┬───────────────┘
                               │
                               ▼
                ┌──────────────────────────────┐
                │        Backend Logic          │
                │     (Node.js Handlers)       │
                └──────────────┬───────────────┘
                               │
                               ▼
                ┌──────────────────────────────┐
                │        Prisma ORM             │
                │   Schema + Query Builder      │
                └──────────────┬───────────────┘
                               │
                               ▼
                ┌──────────────────────────────┐
                │        MySQL Database         │
                │ (Products, Users, Sellers)    │
                └──────────────────────────────┘
```

---

### Architecture Diagram (Mermaid)

```mermaid
flowchart TD
    A[Client Browser] --> B[Next.js Frontend - App Router]
    B --> C[API Routes Backend]
    C --> D[Business Logic Layer]
    D --> E[Prisma ORM]
    E --> F[(MySQL Database)]

    subgraph Deployment
        B --> V[Vercel Deployment]
        F --> R[Railway Database]
    end
```

---

## Core Features

### User Features

* Category & Subcategory Navigation
* Infinite Scroll Product Listings
* Seller-Based Product Discovery
* Recently Viewed Products
* OTP-Based Authentication

---

### 🛠️ Admin Panel

* Product CRUD Operations
* Category/Subcategory Management
* Image Upload System
* Markdown Product Descriptions
* Dashboard with Search & Pagination
* Contact Message Handling

---

### 💳 Payment System

* Cash on Delivery (COD)
* Direct Bank Transfer
* Check Payments
* Admin-configurable payment methods

---

### 📧 Email System

* Dynamic email templates
* Admin-controlled notifications
* Event-based email triggers

---

## 🧱 Tech Stack

### Frontend

* Next.js (App Router)
* React.js
* Tailwind CSS

### Backend

* Next.js API Routes
* Node.js

### Database

* MySQL (Railway)
* Prisma ORM

### Deployment

* Vercel (App)
* Railway (Database)

---

## 🧩 Advanced Engineering Decisions

### 🔗 SEO-Friendly Routing

```
/category/[category]/[subcategory]
/seller/[seller-slug]
```

* Clean URL structure
* Slug-based dynamic routing

---

### ⚡ Performance Optimization

* Infinite scrolling with controlled API calls
* Debounced requests
* Avoided unnecessary re-renders

---

### 🧠 State Management Strategy

* Append vs Replace logic for pagination
* Edge case handling:

  * Empty API responses
  * Duplicate fetch prevention
  * Scroll-trigger bugs

---

### 🏪 Seller System Design

* Each product linked to a seller
* Seller slug system for SEO
* Fallback handling (`Store #ID`)

---

## 🧪 Real-World Challenges Solved

* 🔄 Prisma migrations in production
* 🧠 Infinite scroll state bugs
* ⚠️ Next.js hydration issues
* 🔀 Dynamic routing inconsistencies
* 🚀 Full-stack deployment (Frontend + Backend + DB)

---

## 🚀 Getting Started

### Clone the Repository

```bash
git clone https://github.com/naitik-02/apnarationdemo.git
cd apnarationdemo
```

---

### Install Dependencies

```bash
npm install
```

---

### Environment Setup

Create `.env` file:

```env
DATABASE_URL=your_database_url
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

---

### Run the App

```bash
npm run dev
```

---

## 📈 Future Enhancements

* 🔍 Location-based seller discovery (Geo queries)
* 💬 Real-time order tracking
* 📦 Inventory management system
* 📊 Seller analytics dashboard
* 🔐 Role-based access control (RBAC)

---

## 🤝 Contributing

Contributions are welcome!

```bash
# Fork the repo
# Create your feature branch
git checkout -b feature/your-feature

# Commit changes
git commit -m "Add your feature"

# Push to branch
git push origin feature/your-feature
```
---

## ⭐ Support

If you found this project useful:

* ⭐ Star this repository
* 🍴 Fork it
* 🧑‍💻 Contribute

---

## 👨‍💻 Author

**Naitik Singh**

* Portfolio: [https://your-portfolio.com](https://aboutnaitik.netlify.app/)
* LinkedIn: [https://linkedin.com/in/your-profile](https://www.linkedin.com/in/naitik-singh-130504267/)
* GitHub: [https://github.com/your-username](https://github.com/naitik-02/)

---
