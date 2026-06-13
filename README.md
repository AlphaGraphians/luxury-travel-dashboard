# ✈️ TravelVault – Group Travel Expense Tracker

A **production-ready, luxury-minimalist financial dashboard** for managing group travel expenses. Built with React 19, Vite, TanStack Query, Supabase, and Tailwind CSS.

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| **Deep Forest Green** | `#1a3c2e` | Navigation, Primary Actions |
| **Champagne Gold** | `#c9a84c` | Accents, FAB, Highlights |
| **Ivory** | `#faf8f2` | Backgrounds, Cards |
| Typography | Inter + Playfair Display | Body + Headings |

**UI Patterns:** Glassmorphism cards · Fixed bottom navigation · Smooth modal transitions · Recharts visualizations

---

## 🚀 Quick Start (Demo Mode)

```bash
npm install
npm run dev
```

The app runs in **Demo Mode** automatically when no Supabase credentials are provided — with pre-loaded sample data and 4 switchable users.

---

## 🔧 Supabase Setup

### 1. Create a Supabase Project
Visit [app.supabase.com](https://app.supabase.com) and create a new project.

### 2. Run the SQL Schema
Open **SQL Editor** in your Supabase dashboard and run the full contents of `SUPABASE_SCHEMA.sql`.

### 3. Configure Environment Variables
```bash
cp .env.example .env
```
Edit `.env`:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Create Your First Admin
1. Go to **Authentication → Users → Invite User**
2. After the user signs up, run in SQL Editor:
```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'your@email.com';
```

---

## 📁 Project Structure

```
src/
├── lib/
│   ├── supabase.ts          # Supabase client
│   ├── database.types.ts    # TypeScript types
│   ├── queryFunctions.ts    # All data fetching & mutations
│   └── mockData.ts          # Demo mode sample data
│
├── hooks/
│   ├── useAuth.ts           # Authentication state
│   ├── useFinancials.ts     # TanStack Query hooks
│   └── useRealtime.ts       # Supabase realtime subscriptions
│
├── components/
│   ├── layout/
│   │   ├── Layout.tsx       # App shell
│   │   ├── TopBar.tsx       # Header with user info
│   │   └── BottomNav.tsx    # Mobile navigation
│   └── ui/
│       ├── StatCard.tsx     # Financial stat cards
│       ├── Modal.tsx        # Animated modal
│       ├── Badge.tsx        # Status & role badges
│       ├── Avatar.tsx       # User avatar
│       ├── DemoBanner.tsx   # Demo mode indicator
│       └── LoadingSpinner.tsx
│
└── features/
    ├── auth/
    │   └── LoginScreen.tsx        # Auth with demo quick-switch
    ├── dashboard/
    │   └── DashboardScreen.tsx    # Financial overview + charts
    ├── expenses/
    │   ├── ExpensesScreen.tsx     # Expense list with filtering
    │   └── AddExpenseForm.tsx     # Submit new expense
    ├── contributions/
    │   └── AddContributionForm.tsx # Add pool contribution
    ├── members/
    │   └── MembersScreen.tsx      # Member cards with stats
    ├── reports/
    │   └── ReportsScreen.tsx      # Analytics + CSV export
    └── admin/
        └── AdminScreen.tsx        # Admin panel (RBAC protected)
```

---

## ⚙️ Features

### 💰 Financial Dashboard
- Real-time **Total Pooled Funds** (sum of all contributions)
- **Total Spent** (approved expenses only)
- **Remaining Budget** (Pooled − Spent)
- **Pending Amount** (awaiting admin approval)
- Budget utilization progress bar

### 📊 Charts & Analytics
- Monthly spending area chart (Recharts)
- Category breakdown pie chart
- Member contribution vs spending bar chart
- Category spending progress bars

### 🧾 Expense Management
- Submit expenses with category, amount, description
- Filter by status (Pending / Approved / Rejected) and category
- Search across descriptions and member names
- Admin inline approve/reject with one click

### 👥 Members
- Member cards with net balance (Contribution − Expense)
- Activity stats and spending progress bars
- Join date and role information

### 📋 Reports
- Member Net Balance table
- Professional CSV export with 5 sections:
  - Financial Summary
  - Member Reports
  - Contributions Log
  - Expenses Log
  - Category Breakdown

### 🛡️ Admin Panel (Role-Based Access Control)
- **Pending Queue** — approve/reject expenses
- **User Management** — promote/demote members to admin
- **Overview** — group financial health and contribution log
- Non-admin users are automatically redirected

### 🔄 Real-time & Offline
- TanStack Query caching with 30s stale time
- Supabase Realtime WebSocket subscriptions (when connected)
- Offline-capable via React Query cache
- Network status indicator in header

---

## 🗄️ Database Schema

| Table | Key Columns |
|-------|-------------|
| `profiles` | `id` (auth.uid), `full_name`, `email`, `role` |
| `categories` | `name`, `icon`, `color` |
| `contributions` | `user_id`, `amount`, `note` |
| `expenses` | `user_id`, `category_id`, `amount`, `description`, `status`, `approved_by` |

### RLS Policy Summary
- **Profiles:** All authenticated users read; users update own; admins update any
- **Categories:** All read; admins write
- **Contributions:** All read; users insert own; admins insert any/delete
- **Expenses:** All read; users insert own pending; users delete own pending; admins update/delete any

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 19 + Vite 7 |
| Styling | Tailwind CSS 4 + Custom CSS |
| State / Caching | TanStack Query v5 |
| Backend / DB | Supabase (PostgreSQL + Auth + Realtime) |
| Charts | Recharts |
| Dates | date-fns |
| Notifications | react-hot-toast |
| Icons | lucide-react |
| CSV Export | Native Blob API |

---

## 📄 License

MIT — Built for the TravelVault group finance platform.
