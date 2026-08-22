/** Tipos generados manualmente — alinear con supabase/migrations/. */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      garments: {
        Row: {
          id: string;
          user_id: string;
          image_url: string | null;
          tipo: string | null;
          colores: string[];
          temporada: string | null;
          estilo: string | null;
          fit: "skinny" | "normal" | "oversize" | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          image_url?: string | null;
          tipo?: string | null;
          colores?: string[];
          temporada?: string | null;
          estilo?: string | null;
          fit?: "skinny" | "normal" | "oversize" | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          image_url?: string | null;
          tipo?: string | null;
          colores?: string[];
          temporada?: string | null;
          estilo?: string | null;
          fit?: "skinny" | "normal" | "oversize" | null;
          created_at?: string;
        };
        Relationships: [];
      };
      outfits: {
        Row: {
          id: string;
          user_id: string;
          garment_ids: string[];
          contexto: Json;
          explicacion: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          garment_ids?: string[];
          contexto?: Json;
          explicacion?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          garment_ids?: string[];
          contexto?: Json;
          explicacion?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      outfit_feedback: {
        Row: {
          id: string;
          outfit_id: string;
          user_id: string;
          liked: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          outfit_id: string;
          user_id: string;
          liked: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          outfit_id?: string;
          user_id?: string;
          liked?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          genero: "mujer" | "hombre" | null;
          estilos: string[];
          tonos_favoritos: string[];
          talla: "XS" | "S" | "M" | "L" | "XL" | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          genero?: "mujer" | "hombre" | null;
          estilos?: string[];
          tonos_favoritos?: string[];
          talla?: "XS" | "S" | "M" | "L" | "XL" | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          genero?: "mujer" | "hombre" | null;
          estilos?: string[];
          tonos_favoritos?: string[];
          talla?: "XS" | "S" | "M" | "L" | "XL" | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type GarmentRow = Database["public"]["Tables"]["garments"]["Row"];
export type OutfitRow = Database["public"]["Tables"]["outfits"]["Row"];
export type OutfitFeedbackRow =
  Database["public"]["Tables"]["outfit_feedback"]["Row"];
