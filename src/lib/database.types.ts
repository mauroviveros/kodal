
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "batches": {
                  Row: {
                    "code": string,"created_at": string,"created_by": string | null,"id": string,"manufactured_at": string | null,"notes": string | null,"quantity": number
                  }
                  Insert: {
                    "code": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"manufactured_at"?: string | null,"notes"?: string | null,"quantity": number
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"manufactured_at"?: string | null,"notes"?: string | null,"quantity"?: number
                  }
                  Relationships: [
                    
                  ]
                },"contacts": {
                  Row: {
                    "created_at": string,"email": string | null,"full_name": string,"id": string,"is_primary": boolean,"pet_id": string,"phone": string | null,"relation": Database["public"]['Enums']["contact_relation"],"show_email": boolean,"show_phone": boolean,"show_zone": boolean,"updated_at": string | null,"zone": string | null
                  }
                  Insert: {
                    "created_at"?: string,"email"?: string | null,"full_name": string,"id"?: string,"is_primary"?: boolean,"pet_id": string,"phone"?: string | null,"relation"?: Database["public"]['Enums']["contact_relation"],"show_email"?: boolean,"show_phone"?: boolean,"show_zone"?: boolean,"updated_at"?: string | null,"zone"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"email"?: string | null,"full_name"?: string,"id"?: string,"is_primary"?: boolean,"pet_id"?: string,"phone"?: string | null,"relation"?: Database["public"]['Enums']["contact_relation"],"show_email"?: boolean,"show_phone"?: boolean,"show_zone"?: boolean,"updated_at"?: string | null,"zone"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "contacts_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    }
                  ]
                },"edit_sessions": {
                  Row: {
                    "created_at": string,"email": string,"expires_at": string,"id": string,"medal_id": string,"revoked_at": string | null,"session_hash": string
                  }
                  Insert: {
                    "created_at"?: string,"email": string,"expires_at": string,"id"?: string,"medal_id": string,"revoked_at"?: string | null,"session_hash": string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"expires_at"?: string,"id"?: string,"medal_id"?: string,"revoked_at"?: string | null,"session_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "edit_sessions_medal_id_fkey"
      columns: ["medal_id"]
isOneToOne: false
      referencedRelation: "medals"
      referencedColumns: ["id"]
    }
                  ]
                },"edit_tokens": {
                  Row: {
                    "attempts": number,"created_at": string,"email": string,"expires_at": string,"id": string,"ip_hash": string | null,"kind": Database["public"]['Enums']["token_kind"],"medal_id": string,"token_hash": string,"used_at": string | null
                  }
                  Insert: {
                    "attempts"?: number,"created_at"?: string,"email": string,"expires_at": string,"id"?: string,"ip_hash"?: string | null,"kind": Database["public"]['Enums']["token_kind"],"medal_id": string,"token_hash": string,"used_at"?: string | null
                  }
                  Update: {
                    "attempts"?: number,"created_at"?: string,"email"?: string,"expires_at"?: string,"id"?: string,"ip_hash"?: string | null,"kind"?: Database["public"]['Enums']["token_kind"],"medal_id"?: string,"token_hash"?: string,"used_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "edit_tokens_medal_id_fkey"
      columns: ["medal_id"]
isOneToOne: false
      referencedRelation: "medals"
      referencedColumns: ["id"]
    }
                  ]
                },"medal_status_history": {
                  Row: {
                    "actor": string,"created_at": string,"from_status": Database["public"]['Enums']["medal_status"] | null,"id": number,"medal_id": string,"reason": string | null,"to_status": Database["public"]['Enums']["medal_status"]
                  }
                  Insert: {
                    "actor"?: string,"created_at"?: string,"from_status"?: Database["public"]['Enums']["medal_status"] | null,"id"?: never,"medal_id": string,"reason"?: string | null,"to_status": Database["public"]['Enums']["medal_status"]
                  }
                  Update: {
                    "actor"?: string,"created_at"?: string,"from_status"?: Database["public"]['Enums']["medal_status"] | null,"id"?: never,"medal_id"?: string,"reason"?: string | null,"to_status"?: Database["public"]['Enums']["medal_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "medal_status_history_medal_id_fkey"
      columns: ["medal_id"]
isOneToOne: false
      referencedRelation: "medals"
      referencedColumns: ["id"]
    }
                  ]
                },"medals": {
                  Row: {
                    "activated_at": string | null,"alias": string | null,"batch_id": string | null,"code": string,"created_at": string,"id": string,"lost_at": string | null,"lost_message": string | null,"pet_id": string | null,"slug": string,"status": Database["public"]['Enums']["medal_status"],"updated_at": string | null,"user_id": string | null
                  }
                  Insert: {
                    "activated_at"?: string | null,"alias"?: string | null,"batch_id"?: string | null,"code": string,"created_at"?: string,"id"?: string,"lost_at"?: string | null,"lost_message"?: string | null,"pet_id"?: string | null,"slug"?: string,"status"?: Database["public"]['Enums']["medal_status"],"updated_at"?: string | null,"user_id"?: string | null
                  }
                  Update: {
                    "activated_at"?: string | null,"alias"?: string | null,"batch_id"?: string | null,"code"?: string,"created_at"?: string,"id"?: string,"lost_at"?: string | null,"lost_message"?: string | null,"pet_id"?: string | null,"slug"?: string,"status"?: Database["public"]['Enums']["medal_status"],"updated_at"?: string | null,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "medals_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "batches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medals_pet_id_fkey"
      columns: ["pet_id"]
isOneToOne: false
      referencedRelation: "pets"
      referencedColumns: ["id"]
    }
                  ]
                },"pets": {
                  Row: {
                    "avatar_path": string | null,"birth_date": string | null,"breed": string | null,"created_at": string,"deceased_at": string | null,"gender": Database["public"]['Enums']["pet_gender"],"id": string,"name": string,"notes": string | null,"species": Database["public"]['Enums']["pet_species"],"updated_at": string | null,"user_id": string | null
                  }
                  Insert: {
                    "avatar_path"?: string | null,"birth_date"?: string | null,"breed"?: string | null,"created_at"?: string,"deceased_at"?: string | null,"gender"?: Database["public"]['Enums']["pet_gender"],"id"?: string,"name": string,"notes"?: string | null,"species"?: Database["public"]['Enums']["pet_species"],"updated_at"?: string | null,"user_id"?: string | null
                  }
                  Update: {
                    "avatar_path"?: string | null,"birth_date"?: string | null,"breed"?: string | null,"created_at"?: string,"deceased_at"?: string | null,"gender"?: Database["public"]['Enums']["pet_gender"],"id"?: string,"name"?: string,"notes"?: string | null,"species"?: Database["public"]['Enums']["pet_species"],"updated_at"?: string | null,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"scans": {
                  Row: {
                    "id": number,"ip_hash": string | null,"location": Json | null,"medal_id": string,"scanned_at": string,"user_agent": string | null
                  }
                  Insert: {
                    "id"?: never,"ip_hash"?: string | null,"location"?: Json | null,"medal_id": string,"scanned_at"?: string,"user_agent"?: string | null
                  }
                  Update: {
                    "id"?: never,"ip_hash"?: string | null,"location"?: Json | null,"medal_id"?: string,"scanned_at"?: string,"user_agent"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "scans_medal_id_fkey"
      columns: ["medal_id"]
isOneToOne: false
      referencedRelation: "medals"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "activate_medal":
{ Args: { "p_contact": Json,"p_pet": Json,"p_session_hash": string }; Returns: Json
                           },
"admin_set_medal_status":
{ Args: { "p_medal_id": string,"p_reason"?: string,"p_status": Database["public"]['Enums']["medal_status"] }; Returns: undefined
                           },
"consume_edit_link":
{ Args: { "p_session_hash": string,"p_session_ttl"?: string,"p_token_hash": string }; Returns: Json
                           },
"create_batch":
{ Args: { "p_code": string,"p_notes"?: string,"p_quantity": number }; Returns: string
                           },
"generate_slug":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"get_edit_context":
{ Args: { "p_session_hash": string }; Returns: Json
                           },
"get_public_profile":
{ Args: { "p_ref": string }; Returns: Json
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"issue_edit_token":
{ Args: { "p_email"?: string,"p_ip_hash"?: string,"p_kind": Database["public"]['Enums']["token_kind"],"p_slug": string,"p_token_hash": string,"p_ttl"?: string }; Returns: Json
                           },
"record_scan":
{ Args: { "p_ip_hash"?: string,"p_location"?: Json,"p_slug": string,"p_user_agent"?: string }; Returns: undefined
                           },
"require_edit_session":
{ Args: { "p_session_hash": string }; Returns: {
              "created_at": string,
"email": string,
"expires_at": string,
"id": string,
"medal_id": string,
"revoked_at": string | null,
"session_hash": string
            }
                          SetofOptions: {
        from: "*"
        to: "edit_sessions"
        isOneToOne: true
        isSetofReturn: false
      } },
"require_owner_session":
{ Args: { "p_session_hash": string }; Returns: {
              "created_at": string,
"email": string,
"expires_at": string,
"id": string,
"medal_id": string,
"revoked_at": string | null,
"session_hash": string
            }
                          SetofOptions: {
        from: "*"
        to: "edit_sessions"
        isOneToOne: true
        isSetofReturn: false
      } },
"reset_medal":
{ Args: { "p_medal_id": string,"p_reason"?: string }; Returns: undefined
                           },
"set_lost_mode":
{ Args: { "p_lost": boolean,"p_message"?: string,"p_session_hash": string }; Returns: undefined
                           },
"update_profile":
{ Args: { "p_contact": Json,"p_pet": Json,"p_session_hash": string }; Returns: undefined
                           },
"verify_edit_code":
{ Args: { "p_code_hash": string,"p_session_hash": string,"p_session_ttl"?: string,"p_slug": string }; Returns: Json
                           }
          }
          Enums: {
            "contact_relation": "owner"|"father"|"mother"|"guardian"|"veterinarian"|"emergency","medal_status": "created"|"manufactured"|"active"|"lost"|"disabled","pet_gender": "male"|"female"|"unknown","pet_species": "dog"|"cat"|"other","token_kind": "link"|"code"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "contact_relation": ["owner", "father", "mother", "guardian", "veterinarian", "emergency"],"medal_status": ["created", "manufactured", "active", "lost", "disabled"],"pet_gender": ["male", "female", "unknown"],"pet_species": ["dog", "cat", "other"],"token_kind": ["link", "code"]
          }
        }
} as const

