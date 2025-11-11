export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      doktori: {
        Row: {
          broj_ocjena: number | null
          cjenovnik: Json | null
          created_at: string
          email: string | null
          grad: string
          id: string
          ime: string
          klinika_adresa: string | null
          klinika_id: string | null
          klinika_naziv: string | null
          klinika_slike: Json | null
          latitude: number | null
          lokacija: string
          longitude: number | null
          ocjena: number | null
          odmori: Json | null
          opis: string | null
          pauze: Json | null
          prezime: string
          prihvata_online: boolean | null
          prihvata_ostalo: boolean | null
          radno_vrijeme: Json | null
          slika_profila: string | null
          slika_url: string | null
          slot_trajanje_minuti: number | null
          slug: string | null
          specijalnost: string
          specijalnost_id: string | null
          telefon: string
          updated_at: string
          usluge: Json | null
        }
        Insert: {
          broj_ocjena?: number | null
          cjenovnik?: Json | null
          created_at?: string
          email?: string | null
          grad: string
          id?: string
          ime: string
          klinika_adresa?: string | null
          klinika_id?: string | null
          klinika_naziv?: string | null
          klinika_slike?: Json | null
          latitude?: number | null
          lokacija: string
          longitude?: number | null
          ocjena?: number | null
          odmori?: Json | null
          opis?: string | null
          pauze?: Json | null
          prezime: string
          prihvata_online?: boolean | null
          prihvata_ostalo?: boolean | null
          radno_vrijeme?: Json | null
          slika_profila?: string | null
          slika_url?: string | null
          slot_trajanje_minuti?: number | null
          slug?: string | null
          specijalnost: string
          specijalnost_id?: string | null
          telefon: string
          updated_at?: string
          usluge?: Json | null
        }
        Update: {
          broj_ocjena?: number | null
          cjenovnik?: Json | null
          created_at?: string
          email?: string | null
          grad?: string
          id?: string
          ime?: string
          klinika_adresa?: string | null
          klinika_id?: string | null
          klinika_naziv?: string | null
          klinika_slike?: Json | null
          latitude?: number | null
          lokacija?: string
          longitude?: number | null
          ocjena?: number | null
          odmori?: Json | null
          opis?: string | null
          pauze?: Json | null
          prezime?: string
          prihvata_online?: boolean | null
          prihvata_ostalo?: boolean | null
          radno_vrijeme?: Json | null
          slika_profila?: string | null
          slika_url?: string | null
          slot_trajanje_minuti?: number | null
          slug?: string | null
          specijalnost?: string
          specijalnost_id?: string | null
          telefon?: string
          updated_at?: string
          usluge?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "doktori_klinika_id_fkey"
            columns: ["klinika_id"]
            isOneToOne: false
            referencedRelation: "klinike"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "doktori_specijalnost_id_fkey"
            columns: ["specijalnost_id"]
            isOneToOne: false
            referencedRelation: "specijalnosti"
            referencedColumns: ["id"]
          },
        ]
      }
      gradovi: {
        Row: {
          aktivan: boolean | null
          broj_bolnica: number | null
          broj_doktora: number | null
          broj_klinika: number | null
          created_at: string
          detaljni_opis: string
          hitna_pomoc: string | null
          id: string
          kljucne_tacke: Json | null
          naziv: string
          opis: string
          populacija: string | null
          slug: string
          updated_at: string
        }
        Insert: {
          aktivan?: boolean | null
          broj_bolnica?: number | null
          broj_doktora?: number | null
          broj_klinika?: number | null
          created_at?: string
          detaljni_opis: string
          hitna_pomoc?: string | null
          id?: string
          kljucne_tacke?: Json | null
          naziv: string
          opis: string
          populacija?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          aktivan?: boolean | null
          broj_bolnica?: number | null
          broj_doktora?: number | null
          broj_klinika?: number | null
          created_at?: string
          detaljni_opis?: string
          hitna_pomoc?: string | null
          id?: string
          kljucne_tacke?: Json | null
          naziv?: string
          opis?: string
          populacija?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      klinike: {
        Row: {
          adresa: string
          aktivan: boolean | null
          created_at: string | null
          email: string | null
          grad: string
          id: string
          latitude: number | null
          longitude: number | null
          naziv: string
          opis: string | null
          radno_vrijeme: Json | null
          slike: Json | null
          slug: string | null
          telefon: string
          updated_at: string | null
          website: string | null
        }
        Insert: {
          adresa: string
          aktivan?: boolean | null
          created_at?: string | null
          email?: string | null
          grad: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          naziv: string
          opis?: string | null
          radno_vrijeme?: Json | null
          slike?: Json | null
          slug?: string | null
          telefon: string
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          adresa?: string
          aktivan?: boolean | null
          created_at?: string | null
          email?: string | null
          grad?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          naziv?: string
          opis?: string | null
          radno_vrijeme?: Json | null
          slike?: Json | null
          slug?: string | null
          telefon?: string
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      ocjene: {
        Row: {
          created_at: string
          doktor_id: string
          id: string
          komentar: string | null
          ocjena: number
          user_id: string
        }
        Insert: {
          created_at?: string
          doktor_id: string
          id?: string
          komentar?: string | null
          ocjena: number
          user_id: string
        }
        Update: {
          created_at?: string
          doktor_id?: string
          id?: string
          komentar?: string | null
          ocjena?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ocjene_doktor_id_fkey"
            columns: ["doktor_id"]
            isOneToOne: false
            referencedRelation: "doktori"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          adresa: string | null
          created_at: string
          datum_rodenja: string | null
          grad: string | null
          id: string
          ime: string | null
          prezime: string | null
          role: Database["public"]["Enums"]["app_role"] | null
          telefon: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          adresa?: string | null
          created_at?: string
          datum_rodenja?: string | null
          grad?: string | null
          id?: string
          ime?: string | null
          prezime?: string | null
          role?: Database["public"]["Enums"]["app_role"] | null
          telefon?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          adresa?: string | null
          created_at?: string
          datum_rodenja?: string | null
          grad?: string | null
          id?: string
          ime?: string | null
          prezime?: string | null
          role?: Database["public"]["Enums"]["app_role"] | null
          telefon?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      specijalnosti: {
        Row: {
          aktivan: boolean | null
          created_at: string | null
          id: string
          naziv: string
          opis: string | null
          parent_id: string | null
          updated_at: string | null
        }
        Insert: {
          aktivan?: boolean | null
          created_at?: string | null
          id?: string
          naziv: string
          opis?: string | null
          parent_id?: string | null
          updated_at?: string | null
        }
        Update: {
          aktivan?: boolean | null
          created_at?: string | null
          id?: string
          naziv?: string
          opis?: string | null
          parent_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "specijalnosti_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "specijalnosti"
            referencedColumns: ["id"]
          },
        ]
      }
      termini: {
        Row: {
          cijena: number | null
          created_at: string
          datum_vrijeme: string
          doktor_id: string
          id: string
          napomene: string | null
          razlog: string | null
          status: string | null
          trajanje_minuti: number | null
          updated_at: string
          user_id: string | null
          usluga_id: string | null
        }
        Insert: {
          cijena?: number | null
          created_at?: string
          datum_vrijeme: string
          doktor_id: string
          id?: string
          napomene?: string | null
          razlog?: string | null
          status?: string | null
          trajanje_minuti?: number | null
          updated_at?: string
          user_id?: string | null
          usluga_id?: string | null
        }
        Update: {
          cijena?: number | null
          created_at?: string
          datum_vrijeme?: string
          doktor_id?: string
          id?: string
          napomene?: string | null
          razlog?: string | null
          status?: string | null
          trajanje_minuti?: number | null
          updated_at?: string
          user_id?: string | null
          usluga_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "termini_doktor_id_fkey"
            columns: ["doktor_id"]
            isOneToOne: false
            referencedRelation: "doktori"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "termini_usluga_id_fkey"
            columns: ["usluga_id"]
            isOneToOne: false
            referencedRelation: "usluge"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      usluge: {
        Row: {
          aktivan: boolean | null
          cijena: number | null
          created_at: string | null
          doktor_id: string | null
          id: string
          naziv: string
          opis: string | null
          trajanje_minuti: number
          updated_at: string | null
        }
        Insert: {
          aktivan?: boolean | null
          cijena?: number | null
          created_at?: string | null
          doktor_id?: string | null
          id?: string
          naziv: string
          opis?: string | null
          trajanje_minuti?: number
          updated_at?: string | null
        }
        Update: {
          aktivan?: boolean | null
          cijena?: number | null
          created_at?: string | null
          doktor_id?: string | null
          id?: string
          naziv?: string
          opis?: string | null
          trajanje_minuti?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usluge_doktor_id_fkey"
            columns: ["doktor_id"]
            isOneToOne: false
            referencedRelation: "doktori"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_doctor_auth_account: {
        Args: {
          doctor_email: string
          doctor_ime: string
          doctor_password: string
          doctor_prezime: string
        }
        Returns: string
      }
      current_user_email: { Args: never; Returns: string }
      get_patient_info_for_doctor_appointments: {
        Args: { doctor_email_param: string }
        Returns: {
          ime: string
          prezime: string
          user_id: string
        }[]
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "doctor" | "patient"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "doctor", "patient"],
    },
  },
} as const
