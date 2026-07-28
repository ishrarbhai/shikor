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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          created_at: string
          end_date: string
          event_id: string
          guest_id: string
          guests: number
          id: string
          reference: string
          start_date: string
          status: Database["public"]["Enums"]["booking_status"]
          total_cents: number
        }
        Insert: {
          created_at?: string
          end_date: string
          event_id: string
          guest_id: string
          guests: number
          id?: string
          reference: string
          start_date: string
          status?: Database["public"]["Enums"]["booking_status"]
          total_cents: number
        }
        Update: {
          created_at?: string
          end_date?: string
          event_id?: string
          guest_id?: string
          guests?: number
          id?: string
          reference?: string
          start_date?: string
          status?: Database["public"]["Enums"]["booking_status"]
          total_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "bookings_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          booking_id: string
          created_at: string
          guest_id: string
          host_id: string
          id: string
        }
        Insert: {
          booking_id: string
          created_at?: string
          guest_id: string
          host_id: string
          id?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          guest_id?: string
          host_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "host_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_availability: {
        Row: {
          end_date: string
          event_id: string
          id: string
          is_open_range: boolean
          start_date: string
        }
        Insert: {
          end_date: string
          event_id: string
          id?: string
          is_open_range?: boolean
          start_date: string
        }
        Update: {
          end_date?: string
          event_id?: string
          id?: string
          is_open_range?: boolean
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_availability_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_availability_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_media: {
        Row: {
          created_at: string
          display_order: number
          event_id: string
          id: string
          storage_path: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          event_id: string
          id?: string
          storage_path: string
        }
        Update: {
          created_at?: string
          display_order?: number
          event_id?: string
          id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_media_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_media_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          bring_items: string[]
          capacity: number
          category: Database["public"]["Enums"]["event_category"]
          created_at: string
          description: string
          full_address: string
          host_id: string
          id: string
          lat: number | null
          lng: number | null
          price_cents: number
          price_mode: Database["public"]["Enums"]["price_mode"]
          provided_items: string[]
          region: string
          status: Database["public"]["Enums"]["event_status"]
          target_group: Database["public"]["Enums"]["target_group"]
          title: string
        }
        Insert: {
          bring_items?: string[]
          capacity: number
          category: Database["public"]["Enums"]["event_category"]
          created_at?: string
          description: string
          full_address: string
          host_id: string
          id?: string
          lat?: number | null
          lng?: number | null
          price_cents: number
          price_mode: Database["public"]["Enums"]["price_mode"]
          provided_items?: string[]
          region: string
          status?: Database["public"]["Enums"]["event_status"]
          target_group: Database["public"]["Enums"]["target_group"]
          title: string
        }
        Update: {
          bring_items?: string[]
          capacity?: number
          category?: Database["public"]["Enums"]["event_category"]
          created_at?: string
          description?: string
          full_address?: string
          host_id?: string
          id?: string
          lat?: number | null
          lng?: number | null
          price_cents?: number
          price_mode?: Database["public"]["Enums"]["price_mode"]
          provided_items?: string[]
          region?: string
          status?: Database["public"]["Enums"]["event_status"]
          target_group?: Database["public"]["Enums"]["target_group"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "host_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      host_profiles: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          payout_account_holder: string | null
          payout_account_masked: string | null
          payout_bank_name: string | null
          payout_status: Database["public"]["Enums"]["payout_status"]
          profile_id: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          payout_account_holder?: string | null
          payout_account_masked?: string | null
          payout_bank_name?: string | null
          payout_status?: Database["public"]["Enums"]["payout_status"]
          profile_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          payout_account_holder?: string | null
          payout_account_masked?: string | null
          payout_bank_name?: string | null
          payout_status?: Database["public"]["Enums"]["payout_status"]
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "host_profiles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          onboarded_at: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name: string
          id: string
          onboarded_at?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          onboarded_at?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
        }
        Relationships: []
      }
      wallet_ledger: {
        Row: {
          amount_cents: number
          booking_id: string | null
          created_at: string
          entry_type: Database["public"]["Enums"]["ledger_entry_type"]
          host_id: string
          id: string
          memo: string | null
          payout_status: Database["public"]["Enums"]["payout_status"]
        }
        Insert: {
          amount_cents: number
          booking_id?: string | null
          created_at?: string
          entry_type: Database["public"]["Enums"]["ledger_entry_type"]
          host_id: string
          id?: string
          memo?: string | null
          payout_status?: Database["public"]["Enums"]["payout_status"]
        }
        Update: {
          amount_cents?: number
          booking_id?: string | null
          created_at?: string
          entry_type?: Database["public"]["Enums"]["ledger_entry_type"]
          host_id?: string
          id?: string
          memo?: string | null
          payout_status?: Database["public"]["Enums"]["payout_status"]
        }
        Relationships: [
          {
            foreignKeyName: "wallet_ledger_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_ledger_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "host_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_events: {
        Row: {
          bring_items: string[] | null
          capacity: number | null
          category: Database["public"]["Enums"]["event_category"] | null
          created_at: string | null
          description: string | null
          host_id: string | null
          id: string | null
          price_cents: number | null
          price_mode: Database["public"]["Enums"]["price_mode"] | null
          provided_items: string[] | null
          region: string | null
          status: Database["public"]["Enums"]["event_status"] | null
          target_group: Database["public"]["Enums"]["target_group"] | null
          title: string | null
        }
        Insert: {
          bring_items?: string[] | null
          capacity?: number | null
          category?: Database["public"]["Enums"]["event_category"] | null
          created_at?: string | null
          description?: string | null
          host_id?: string | null
          id?: string | null
          price_cents?: number | null
          price_mode?: Database["public"]["Enums"]["price_mode"] | null
          provided_items?: string[] | null
          region?: string | null
          status?: Database["public"]["Enums"]["event_status"] | null
          target_group?: Database["public"]["Enums"]["target_group"] | null
          title?: string | null
        }
        Update: {
          bring_items?: string[] | null
          capacity?: number | null
          category?: Database["public"]["Enums"]["event_category"] | null
          created_at?: string | null
          description?: string | null
          host_id?: string | null
          id?: string | null
          price_cents?: number | null
          price_mode?: Database["public"]["Enums"]["price_mode"] | null
          provided_items?: string[] | null
          region?: string | null
          status?: Database["public"]["Enums"]["event_status"] | null
          target_group?: Database["public"]["Enums"]["target_group"] | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "host_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      create_booking_with_ledger: {
        Args: {
          p_end_date: string
          p_event_id: string
          p_guest_id: string
          p_guests: number
          p_start_date: string
        }
        Returns: {
          booking_id: string
          reference: string
        }[]
      }
      platform_fee_pct: { Args: never; Returns: number }
      request_payout: { Args: { p_host_id: string }; Returns: number }
    }
    Enums: {
      booking_status:
        | "pending_payment"
        | "confirmed"
        | "cancelled"
        | "completed"
      event_category:
        | "Farming"
        | "Automotive"
        | "Crafting"
        | "Home & Maintenance"
        | "Wellness"
        | "Culinary"
        | "Adventure"
        | "Arts"
      event_status: "draft" | "published" | "unpublished"
      ledger_entry_type: "credit" | "fee" | "refund" | "payout"
      payout_status: "pending" | "payout_requested" | "paid" | "reversed"
      price_mode: "per_person" | "per_group"
      target_group: "Solo" | "Friends" | "Family" | "Couples"
      user_role: "guest" | "host" | "both"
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
      booking_status: [
        "pending_payment",
        "confirmed",
        "cancelled",
        "completed",
      ],
      event_category: [
        "Farming",
        "Automotive",
        "Crafting",
        "Home & Maintenance",
        "Wellness",
        "Culinary",
        "Adventure",
        "Arts",
      ],
      event_status: ["draft", "published", "unpublished"],
      ledger_entry_type: ["credit", "fee", "refund", "payout"],
      payout_status: ["pending", "payout_requested", "paid", "reversed"],
      price_mode: ["per_person", "per_group"],
      target_group: ["Solo", "Friends", "Family", "Couples"],
      user_role: ["guest", "host", "both"],
    },
  },
} as const
