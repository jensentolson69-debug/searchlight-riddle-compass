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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      aa_notes: {
        Row: {
          content: string
          created_at: string
          id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          source?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          source?: string
        }
        Relationships: []
      }
      riddle_reviews: {
        Row: {
          answer: string | null
          ask_count: number
          created_at: string
          last_seen_at: string
          proposed_answer: string
          reviewed_at: string | null
          riddle: string
          riddle_key: string
          status: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          ask_count?: number
          created_at?: string
          last_seen_at?: string
          proposed_answer: string
          reviewed_at?: string | null
          riddle: string
          riddle_key: string
          status?: string
        }
        Update: {
          answer?: string | null
          ask_count?: number
          created_at?: string
          last_seen_at?: string
          proposed_answer?: string
          reviewed_at?: string | null
          riddle?: string
          riddle_key?: string
          status?: string
        }
        Relationships: []
      }
      solved_riddles: {
        Row: {
          answer: string
          expires_at: string
          facts_version: string
          riddle: string
          riddle_key: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          expires_at: string
          facts_version: string
          riddle: string
          riddle_key: string
          verified_at?: string
        }
        Update: {
          answer?: string
          expires_at?: string
          facts_version?: string
          riddle?: string
          riddle_key?: string
          verified_at?: string
        }
        Relationships: []
      }
      tracker_snapshots: {
        Row: {
          content: string
          id: string
          last_error: string | null
          lease_until: string | null
          refreshed_at: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string
          id: string
          last_error?: string | null
          lease_until?: string | null
          refreshed_at?: string | null
        }
        Update: {
          content?: string
          id?: string
          last_error?: string | null
          lease_until?: string | null
          refreshed_at?: string | null
        }
        Relationships: []
      }
      unanswered_riddles: {
        Row: {
          ask_count: number
          created_at: string
          last_seen_at: string
          riddle: string
          riddle_key: string
        }
        ComputedFields: never
        Insert: {
          ask_count?: number
          created_at?: string
          last_seen_at?: string
          riddle: string
          riddle_key: string
        }
        Update: {
          ask_count?: number
          created_at?: string
          last_seen_at?: string
          riddle?: string
          riddle_key?: string
        }
        Relationships: []
      }
      worker_riddle_counts: {
        Row: {
          bucket: string
          n: number
        }
        ComputedFields: never
        Insert: {
          bucket: string
          n?: number
        }
        Update: {
          bucket?: string
          n?: number
        }
        Relationships: []
      }
      worker_riddle_jobs: {
        Row: {
          alt: string | null
          answer: string | null
          expires_at: string
          riddle_key: string
          ticket: string | null
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          answer?: string | null
          expires_at: string
          riddle_key: string
          ticket?: string | null
        }
        Update: {
          alt?: string | null
          answer?: string | null
          expires_at?: string
          riddle_key?: string
          ticket?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      acquire_tracker_sync: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      record_riddle_review: {
        Args: { p_answer: string; p_key: string; p_riddle: string }
        Returns: undefined
      }
      review_riddle_answer: {
        Args: {
          p_action: string
          p_answer?: string
          p_expected: string
          p_key: string
        }
        Returns: Json
      }
      worker_riddle_request: {
        Args: {
          p_action: string
          p_alt?: string
          p_answer?: string
          p_key: string
          p_ready?: boolean
          p_ticket?: string
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
