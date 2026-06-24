# Waterproof Time — Employee Time Tracking App

A full-stack time tracking web app for a small waterproofing business. Employees submit daily time reports; admins manage the team, job sites, and approve/export reports.

## Tech Stack

- **Next.js** (App Router) with TypeScript
- **Tailwind CSS**
- **Supabase** (PostgreSQL, Auth, Row Level Security)

## Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Copy your project URL and anon key from **Settings → API**.

### 2. Run database migrations

In the Supabase SQL Editor, run the contents of:

```
supabase/migrations/001_initial_schema.sql
```

### 3. Create the first admin user

1. In Supabase Dashboard, go to **Authentication → Users** and create a user with email/password.
2. Copy the user's UUID from the users table.
3. Run this SQL (replace placeholders):

```sql
INSERT INTO employees (user_id, email, full_name, phone, role, active)
VALUES (
  'YOUR_AUTH_USER_UUID',
  'admin@yourcompany.com',
  'Admin Name',
  '555-0100',
  'admin',
  true
);
```

### 4. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

The service role key is required for admin actions like creating employee accounts.

### 5. Run the app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with your admin account.

## User Roles

### Employee
- Sign in with email/password
- Submit daily time reports (job site, date, start/end time, break, notes)
- View only their own reports

### Admin
- Create, edit, and deactivate employees
- Create, edit, and deactivate job sites
- View all reports with filters (employee, date, job site)
- Edit and approve reports
- Export filtered reports to CSV

## Project Structure

```
src/
├── app/
│   ├── login/              # Sign-in page
│   ├── reports/            # Employee reports
│   ├── admin/
│   │   ├── employees/      # Employee management
│   │   ├── job-sites/      # Job site management
│   │   └── reports/        # All reports + filters
│   └── api/reports/export/ # CSV export
├── components/             # UI and feature components
├── lib/
│   ├── actions/            # Server actions
│   ├── supabase/           # Supabase clients
│   └── auth.ts             # Auth helpers
└── types/                  # TypeScript types
supabase/migrations/        # SQL schema + RLS policies
```

## Row Level Security

- **Employees** can read their own profile, read active job sites, and CRUD their own unapproved time reports.
- **Admins** have full access to all tables via the `is_admin()` helper function.
