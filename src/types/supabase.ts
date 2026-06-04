export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: string
          status: string
          tokensIn: number
          tokensOut: number
          active: boolean
          created_at: string
          updated_at: string
          metadata: Json
        },
        Insert: {
          id: string
          email: string
          name?: string
          role?: string
          status?: string
          tokensIn?: number
          tokensOut?: number
          active?: boolean
          created_at?: string
          updated_at?: string
          metadata?: Json
        },
        Update: {
          id?: string
          email?: string
          name?: string
          role?: string
          status?: string
          tokensIn?: number
          tokensOut?: number
          active?: boolean
          created_at?: string
          updated_at?: string
          metadata?: Json
        }
      },
      projects: {
        Row: {
          id: string
          ownerId: string
          name: string
          description: string
          status: string
          memberIds: string[]
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          ownerId: string
          name: string
          description?: string
          status?: string
          memberIds?: string[]
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          ownerId?: string
          name?: string
          description?: string
          status?: string
          memberIds?: string[]
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      chats: {
        Row: {
          id: string
          userId: string
          title: string
          messages: Json
          created_at: string
          updated_at: string
          memberIds: string[]
        }
        Insert: {
          id?: string
          userId: string
          title: string
          messages?: Json
          created_at?: string
          updated_at?: string
          memberIds?: string[]
        }
        Update: {
          id?: string
          userId?: string
          title?: string
          messages?: Json
          created_at?: string
          updated_at?: string
          memberIds?: string[]
        }
      }
      activities: {
        Row: {
          id: string
          userId: string
          userName: string
          action: string
          entity: string
          details: string
          timestamp: number
          type: string
          projectId: string | null
          metadata: Json
        },
        Insert: {
          id?: string
          userId: string
          userName: string
          action: string
          entity: string
          details: string
          timestamp: number
          type: string
          projectId?: string | null
          metadata?: Json
        },
        Update: {
          id?: string
          userId?: string
          userName?: string
          action?: string
          entity?: string
          details?: string
          timestamp?: number
          type?: string
          projectId?: string | null
          metadata?: Json
        }
      },
      notifications: {
        Row: {
          id: string
          userId: string
          title: string
          message: string
          type: string
          priority: string
          status: string
          timestamp: number
          metadata: Json
        }
        Insert: {
          id?: string
          userId: string
          title: string
          message: string
          type: string
          priority?: string
          status?: string
          timestamp: number
          metadata?: Json
        }
        Update: {
          id?: string
          userId?: string
          title?: string
          message?: string
          type?: string
          priority?: string
          status?: string
          timestamp?: number
          metadata?: Json
        }
      }
      user_settings: {
        Row: {
          user_id: string
          key: string
          value: Json
          updated_at: string
        },
        Insert: {
          user_id: string
          key: string
          value: Json
          updated_at?: string
        },
        Update: {
          user_id?: string
          key?: string
          value?: Json
          updated_at?: string
        }
      },
      autosaves: {
        Row: {
          id: string
          userId: string
          type: string
          data: Json
          updatedAt: number
        }
        Insert: {
          id: string
          userId: string
          type: string
          data: Json
          updatedAt: number
        }
        Update: {
          id?: string
          userId?: string
          type?: string
          data?: Json
          updatedAt?: number
        }
      },
      project_members: {
        Row: {
          id: string
          projectId: string
          userId: string
          role: string
          created_at: string
          invited_by: string | null
          joined_at: string | null
        }
        Insert: {
          id?: string
          projectId: string
          userId: string
          role: string
          created_at?: string
          invited_by?: string | null
          joined_at?: string | null
        }
        Update: {
          id?: string
          projectId?: string
          userId?: string
          role?: string
          created_at?: string
          invited_by?: string | null
          joined_at?: string | null
        }
      },
      internal_user_invitations: {
        Row: {
          id: string
          email: string
          role: string
          token: string
          invited_by: string
          created_at: string
          expires_at: string
          used: boolean
        }
        Insert: {
          id?: string
          email: string
          role: string
          token: string
          invited_by: string
          created_at?: string
          expires_at: string
          used?: boolean
        }
        Update: {
          id?: string
          email?: string
          role?: string
          token?: string
          invited_by?: string
          created_at?: string
          expires_at?: string
          used?: boolean
        }
      },
      project_invitations: {
        Row: {
          id: string
          projectId: string
          email: string
          role: string
          token: string
          invited_by: string
          created_at: string
          expires_at: string
          used: boolean
        }
        Insert: {
          id?: string
          projectId: string
          email: string
          role: string
          token: string
          invited_by: string
          created_at?: string
          expires_at: string
          used?: boolean
        }
        Update: {
          id?: string
          projectId?: string
          email?: string
          role?: string
          token?: string
          invited_by?: string
          created_at?: string
          expires_at?: string
          used?: boolean
        }
      },
      roles: {
        Row: {
          id: string
          name: string
          description: string | null
          permissions: string[]
          is_system: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          permissions?: string[]
          is_system?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          permissions?: string[]
          is_system?: boolean
          created_at?: string
        }
      },
      permissions: {
        Row: {
          id: string
          name: string
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          created_at?: string
        }
      },
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: string
          created_at: string
          updated_at: string
          created_by: string | null
          last_login: string | null
          mfa_enabled: boolean
          revoked: boolean
          tokensIn: number
          tokensOut: number
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: string
          created_at?: string
          updated_at?: string
          created_by?: string | null
          last_login?: string | null
          mfa_enabled?: boolean
          revoked?: boolean
          tokensIn?: number
          tokensOut?: number
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: string
          created_at?: string
          updated_at?: string
          created_by?: string | null
          last_login?: string | null
          mfa_enabled?: boolean
          revoked?: boolean
          tokensIn?: number
          tokensOut?: number
        }
      },
      audit_logs: {
        Row: {
          id: string
          user_id: string
          action: string
          entity_type: string
          entity_id: string
          details: Json
          timestamp: string
        }
        Insert: {
          id?: string
          user_id: string
          action: string
          entity_type: string
          entity_id: string
          details?: Json
          timestamp?: string
        }
        Update: {
          id?: string
          user_id?: string
          action?: string
          entity_type?: string
          entity_id?: string
          details?: Json
          timestamp?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
