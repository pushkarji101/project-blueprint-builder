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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      daily_tasks: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          goal_id: string | null
          id: string
          task_date: string
          title: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          goal_id?: string | null
          id?: string
          task_date?: string
          title: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          goal_id?: string | null
          id?: string
          task_date?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_tasks_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_streaks: {
        Row: {
          created_at: string
          current_streak: number
          goal_id: string
          id: string
          last_completed_date: string | null
          longest_streak: number
          streak_broken_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_streak?: number
          goal_id: string
          id?: string
          last_completed_date?: string | null
          longest_streak?: number
          streak_broken_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_streak?: number
          goal_id?: string
          id?: string
          last_completed_date?: string | null
          longest_streak?: number
          streak_broken_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_streaks_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          can_edit_after: string
          category: Database["public"]["Enums"]["goal_category"] | null
          created_at: string
          duration_days: number
          end_date: string
          id: string
          is_active: boolean
          is_primary: boolean
          start_date: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          can_edit_after?: string
          category?: Database["public"]["Enums"]["goal_category"] | null
          created_at?: string
          duration_days?: number
          end_date?: string
          id?: string
          is_active?: boolean
          is_primary?: boolean
          start_date?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          can_edit_after?: string
          category?: Database["public"]["Enums"]["goal_category"] | null
          created_at?: string
          duration_days?: number
          end_date?: string
          id?: string
          is_active?: boolean
          is_primary?: boolean
          start_date?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      group_member_streaks: {
        Row: {
          created_at: string
          current_streak: number
          id: string
          last_completed_date: string | null
          longest_streak: number
          mutual_goal_id: string
          streak_broken_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_streak?: number
          id?: string
          last_completed_date?: string | null
          longest_streak?: number
          mutual_goal_id: string
          streak_broken_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_streak?: number
          id?: string
          last_completed_date?: string | null
          longest_streak?: number
          mutual_goal_id?: string
          streak_broken_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_member_streaks_mutual_goal_id_fkey"
            columns: ["mutual_goal_id"]
            isOneToOne: false
            referencedRelation: "mutual_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      mutual_goal_daily_status: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          mutual_goal_id: string
          status: string
          status_date: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          mutual_goal_id: string
          status?: string
          status_date?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          mutual_goal_id?: string
          status?: string
          status_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mutual_goal_daily_status_mutual_goal_id_fkey"
            columns: ["mutual_goal_id"]
            isOneToOne: false
            referencedRelation: "mutual_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      mutual_goal_members: {
        Row: {
          id: string
          joined_at: string
          mutual_goal_id: string
          total_completed: number
          total_failed: number
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          mutual_goal_id: string
          total_completed?: number
          total_failed?: number
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          mutual_goal_id?: string
          total_completed?: number
          total_failed?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mutual_goal_members_mutual_goal_id_fkey"
            columns: ["mutual_goal_id"]
            isOneToOne: false
            referencedRelation: "mutual_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      mutual_goals: {
        Row: {
          created_at: string
          creator_id: string
          description: string | null
          duration_days: number
          end_date: string
          id: string
          invite_code: string
          invite_link: string | null
          is_active: boolean
          start_date: string
          title: string
        }
        Insert: {
          created_at?: string
          creator_id: string
          description?: string | null
          duration_days: number
          end_date: string
          id?: string
          invite_code?: string
          invite_link?: string | null
          is_active?: boolean
          start_date?: string
          title: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          description?: string | null
          duration_days?: number
          end_date?: string
          id?: string
          invite_code?: string
          invite_link?: string | null
          is_active?: boolean
          start_date?: string
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          name: string
          notification_enabled: boolean
          onboarding_completed: boolean
          updated_at: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id: string
          name: string
          notification_enabled?: boolean
          onboarding_completed?: boolean
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          name?: string
          notification_enabled?: boolean
          onboarding_completed?: boolean
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      streaks: {
        Row: {
          created_at: string
          current_streak: number
          id: string
          last_completed_date: string | null
          longest_streak: number
          streak_broken_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_streak?: number
          id?: string
          last_completed_date?: string | null
          longest_streak?: number
          streak_broken_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_streak?: number
          id?: string
          last_completed_date?: string | null
          longest_streak?: number
          streak_broken_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      join_mutual_goal_by_invite_code: {
        Args: { p_invite_code: string }
        Returns: Json
      }
    }
    Enums: {
      goal_category: "career" | "fitness" | "skill" | "money" | "discipline"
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
      goal_category: ["career", "fitness", "skill", "money", "discipline"],
    },
  },
} as const
