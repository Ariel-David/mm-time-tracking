-- Employee time tracking schema for waterproofing business

-- Custom types
CREATE TYPE user_role AS ENUM ('admin', 'employee');

-- Employees (linked to Supabase auth.users)
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'employee',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Job sites
CREATE TABLE job_sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Time reports
CREATE TABLE time_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  job_site_id UUID NOT NULL REFERENCES job_sites(id) ON DELETE RESTRICT,
  work_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  break_minutes INTEGER NOT NULL DEFAULT 0 CHECK (break_minutes >= 0),
  notes TEXT,
  approved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT valid_time_range CHECK (end_time > start_time)
);

CREATE INDEX idx_time_reports_employee ON time_reports(employee_id);
CREATE INDEX idx_time_reports_job_site ON time_reports(job_site_id);
CREATE INDEX idx_time_reports_work_date ON time_reports(work_date);
CREATE INDEX idx_employees_user_id ON employees(user_id);

-- Helper: current user's employee row
CREATE OR REPLACE FUNCTION get_my_employee_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM employees WHERE user_id = auth.uid() AND active = true LIMIT 1;
$$;

-- Helper: check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM employees
    WHERE user_id = auth.uid() AND role = 'admin' AND active = true
  );
$$;

-- Row Level Security
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_reports ENABLE ROW LEVEL SECURITY;

-- Employees policies
CREATE POLICY "Admins manage all employees"
  ON employees FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Employees read own profile"
  ON employees FOR SELECT
  USING (user_id = auth.uid());

-- Job sites policies
CREATE POLICY "Admins manage all job sites"
  ON job_sites FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Employees read active job sites"
  ON job_sites FOR SELECT
  USING (active = true OR is_admin());

-- Time reports policies
CREATE POLICY "Admins manage all reports"
  ON time_reports FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Employees read own reports"
  ON time_reports FOR SELECT
  USING (employee_id = get_my_employee_id());

CREATE POLICY "Employees insert own reports"
  ON time_reports FOR INSERT
  WITH CHECK (employee_id = get_my_employee_id());

CREATE POLICY "Employees update own unapproved reports"
  ON time_reports FOR UPDATE
  USING (employee_id = get_my_employee_id() AND approved = false)
  WITH CHECK (employee_id = get_my_employee_id() AND approved = false);

-- Auto-create employee profile trigger (for seed/bootstrap via service role)
-- Admins create employees via API with service role; no auto-trigger needed.
