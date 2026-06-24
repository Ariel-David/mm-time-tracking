export type UserRole = "admin" | "employee";

export interface Employee {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  active: boolean;
  created_at: string;
}

export interface JobSite {
  id: string;
  name: string;
  address: string;
  active: boolean;
  created_at: string;
}

export interface TimeReport {
  id: string;
  employee_id: string;
  job_site_id: string;
  work_date: string;
  start_time: string;
  end_time: string;
  break_minutes: number;
  notes: string | null;
  approved: boolean;
  created_at: string;
}

export interface TimeReportWithRelations extends TimeReport {
  employees: Pick<Employee, "id" | "full_name" | "email">;
  job_sites: Pick<JobSite, "id" | "name" | "address">;
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      employees: {
        Row: Employee;
        Insert: {
          id?: string;
          user_id: string;
          email: string;
          full_name: string;
          phone?: string | null;
          role?: UserRole;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          email?: string;
          full_name?: string;
          phone?: string | null;
          role?: UserRole;
          active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      job_sites: {
        Row: JobSite;
        Insert: {
          id?: string;
          name: string;
          address: string;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          address?: string;
          active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      time_reports: {
        Row: TimeReport;
        Insert: {
          id?: string;
          employee_id: string;
          job_site_id: string;
          work_date: string;
          start_time: string;
          end_time: string;
          break_minutes?: number;
          notes?: string | null;
          approved?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          job_site_id?: string;
          work_date?: string;
          start_time?: string;
          end_time?: string;
          break_minutes?: number;
          notes?: string | null;
          approved?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "time_reports_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "time_reports_job_site_id_fkey";
            columns: ["job_site_id"];
            isOneToOne: false;
            referencedRelation: "job_sites";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_my_employee_id: { Args: Record<string, never>; Returns: string };
      is_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: {
      user_role: UserRole;
    };
    CompositeTypes: Record<string, never>;
  };
}
