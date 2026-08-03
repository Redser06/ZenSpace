/* Storage & Lovable Export Module */

const STORAGE_KEY = 'zen_space_office_data_v1';

export class StorageManager {
  static loadData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to parse localStorage data', e);
      return null;
    }
  }

  static saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }

  static exportLovableSchema(data) {
    const lovablePackage = {
      app_meta: {
        name: "ZenSpace Dog-Friendly Home Office Planner",
        version: "1.0.0",
        exported_at: new Date().toISOString(),
        target_platform: "Lovable + Supabase"
      },
      tables: {
        projects: [
          {
            id: "proj-default",
            name: "Home Office Renovation & Setup",
            room_length_m: data.floorplan?.roomWidth || 3.5,
            room_width_m: data.floorplan?.roomHeight || 3.0,
            active_theme: data.theme || "walnut-minimalist",
            created_at: new Date().toISOString()
          }
        ],
        floorplan_items: data.floorplan?.items || [],
        equipment: data.equipment || [],
        cable_checklist: data.cableChecklist || [],
        ergonomics_profile: data.ergonomics || {
          userHeightCm: 178,
          deskHeightCm: 72,
          eyeDistanceCm: 65,
          monitorSize: 34
        }
      },
      supabase_sql_seed: `
-- Lovable & Supabase Database Migration Seed
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  room_length_m NUMERIC DEFAULT 3.5,
  room_width_m NUMERIC DEFAULT 3.0,
  active_theme TEXT DEFAULT 'walnut-minimalist',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.equipment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  power_draw_w INT DEFAULT 0,
  cost NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Owned',
  mount TEXT
);

-- Enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read Access" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON public.equipment FOR SELECT USING (true);
      `
    };

    return JSON.stringify(lovablePackage, null, 2);
  }
}
