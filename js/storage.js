/* Storage & Lovable Export Module */

const STORAGE_KEY = 'zen_space_office_data_v1';
const DATA_VERSION = 1;

export class StorageManager {
  static loadData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      // Ensure version field exists for future migrations
      if (!parsed.version) parsed.version = DATA_VERSION;
      return parsed;
    } catch (e) {
      console.error('Failed to parse localStorage data', e);
      return null;
    }
  }

  static saveData(data) {
    try {
      const toSave = { ...(data || {}), version: DATA_VERSION };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }

  static exportLovableSchema(data) {
    const lovablePackage = {
      app_meta: {
        name: "ZenSpace Dog-Friendly Home Office Planner",
        version: "2.5.0",
        exported_at: new Date().toISOString(),
        target_platform: "Lovable + Supabase"
      },
      tables: {
        projects: [
          {
            id: "proj-default",
            name: "Home Office Renovation & Setup",
            room_width_m: data.floorplan?.roomWidth || 3.5,
            room_depth_m: data.floorplan?.roomHeight || 3.0,
            room_area_m2: ((data.floorplan?.roomWidth || 3.5) * (data.floorplan?.roomHeight || 3.0)),
            active_theme: data.theme || "walnut-minimalist",
            created_at: new Date().toISOString()
          }
        ],
        floorplan_items: data.floorplan?.items || [],
        equipment: data.equipment || [],
        cable_checklist: data.cableChecklist || [],
        ergonomics_profile: data.ergonomicsProfile || {
          userHeightCm: 178,
          deskHeightCm: 72,
          eyeDistanceCm: 65,
          monitorSize: 34,
          webcamHeightAboveFloorCm: 130
        }
      },
      supabase_sql_seed: `
-- Lovable & Supabase Database Migration Seed
-- NOTE: RLS policies below are STUBS for authenticated users only.
-- Tighten these policies (e.g., owner_id checks) before production deployment.

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  room_width_m NUMERIC DEFAULT 3.5,
  room_depth_m NUMERIC DEFAULT 3.0,
  room_area_m2 NUMERIC DEFAULT 10.5,
  active_theme TEXT DEFAULT 'walnut-minimalist',
  created_at TIMESTAMPTZ DEFAULT now(),
  owner_id UUID REFERENCES auth.users(id) -- placeholder for production owner check
);

CREATE TABLE IF NOT EXISTS public.floorplan_items (
  id TEXT PRIMARY KEY,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  label TEXT,
  x NUMERIC DEFAULT 0,
  y NUMERIC DEFAULT 0,
  w NUMERIC DEFAULT 1,
  h NUMERIC DEFAULT 1,
  color TEXT,
  rotation NUMERIC DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.equipment (
  id TEXT PRIMARY KEY,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  power_draw_w INT DEFAULT 0,
  cost NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Owned',
  mount TEXT,
  cables_needed TEXT[] DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS public.cable_checklist (
  id TEXT PRIMARY KEY,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  task TEXT NOT NULL,
  category TEXT,
  completed BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.ergonomics_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  user_height_cm INT DEFAULT 178,
  desk_height_cm INT DEFAULT 72,
  eye_distance_cm INT DEFAULT 65,
  monitor_size INT DEFAULT 34,
  webcam_height_above_floor_cm INT DEFAULT 130
);

-- Enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.floorplan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cable_checklist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ergonomics_profiles ENABLE ROW LEVEL SECURITY;

-- Authenticated-user-only SELECT stubs (replace with owner_id checks in production)
CREATE POLICY "auth_select_projects" ON public.projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_select_floorplan_items" ON public.floorplan_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_select_equipment" ON public.equipment FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_select_cable_checklist" ON public.cable_checklist FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_select_ergonomics_profiles" ON public.ergonomics_profiles FOR SELECT TO authenticated USING (true);

-- Authenticated-user-only write stubs (must be tightened before production)
CREATE POLICY "auth_insert_projects" ON public.projects FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_projects" ON public.projects FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_projects" ON public.projects FOR DELETE TO authenticated USING (true);

CREATE POLICY "auth_insert_floorplan_items" ON public.floorplan_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_floorplan_items" ON public.floorplan_items FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_floorplan_items" ON public.floorplan_items FOR DELETE TO authenticated USING (true);

CREATE POLICY "auth_insert_equipment" ON public.equipment FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_equipment" ON public.equipment FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_equipment" ON public.equipment FOR DELETE TO authenticated USING (true);

CREATE POLICY "auth_insert_cable_checklist" ON public.cable_checklist FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_cable_checklist" ON public.cable_checklist FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_cable_checklist" ON public.cable_checklist FOR DELETE TO authenticated USING (true);

CREATE POLICY "auth_insert_ergonomics_profiles" ON public.ergonomics_profiles FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_ergonomics_profiles" ON public.ergonomics_profiles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_ergonomics_profiles" ON public.ergonomics_profiles FOR DELETE TO authenticated USING (true);
      `
    };

    return JSON.stringify(lovablePackage, null, 2);
  }
}
