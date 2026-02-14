export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    public: {
        Tables: {
            categories: {
                Row: {
                    icon: string | null
                    id: string
                    label: string
                }
                Insert: {
                    icon?: string | null
                    id: string
                    label: string
                }
                Update: {
                    icon?: string | null
                    id?: string
                    label?: string
                }
                Relationships: []
            }
            chat_messages: {
                Row: {
                    content: string
                    created_at: string | null
                    id: string
                    is_read: boolean | null
                    room_id: string
                    sender_id: string
                }
                Insert: {
                    content: string
                    created_at?: string | null
                    id?: string
                    is_read?: boolean | null
                    room_id: string
                    sender_id: string
                }
                Update: {
                    content?: string
                    created_at?: string | null
                    id?: string
                    is_read?: boolean | null
                    room_id?: string
                    sender_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "chat_messages_room_id_fkey"
                        columns: ["room_id"]
                        isOneToOne: false
                        referencedRelation: "chat_rooms"
                        referencedColumns: ["id"]
                    },
                ]
            }
            favorites: {
                Row: {
                    created_at: string | null
                    listing_id: string
                    user_id: string
                }
                Insert: {
                    created_at?: string | null
                    listing_id: string
                    user_id: string
                }
                Update: {
                    created_at?: string | null
                    listing_id?: string
                    user_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "favorites_listing_id_fkey"
                        columns: ["listing_id"]
                        isOneToOne: false
                        referencedRelation: "listings"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "favorites_user_id_fkey"
                        columns: ["user_id"]
                        isOneToOne: false
                        referencedRelation: "users"
                        referencedColumns: ["id"]
                    },
                ]
            }
            chat_rooms: {
                Row: {
                    buyer_id: string
                    created_at: string | null
                    id: string
                    last_message: string | null
                    last_message_at: string | null
                    listing_id: string | null
                    seller_id: string
                }
                Insert: {
                    buyer_id: string
                    created_at?: string | null
                    id?: string
                    last_message?: string | null
                    last_message_at?: string | null
                    listing_id?: string | null
                    seller_id: string
                }
                Update: {
                    buyer_id?: string
                    created_at?: string | null
                    id?: string
                    last_message?: string | null
                    last_message_at?: string | null
                    listing_id?: string | null
                    seller_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "chat_rooms_listing_id_fkey"
                        columns: ["listing_id"]
                        isOneToOne: false
                        referencedRelation: "listings"
                        referencedColumns: ["id"]
                    },
                ]
            }
            listing_types: {
                Row: {
                    id: number
                    label: string
                    sub_category_id: number
                }
                Insert: {
                    id?: number
                    label: string
                    sub_category_id: number
                }
                Update: {
                    id?: number
                    label?: string
                    sub_category_id?: number
                }
                Relationships: [
                    {
                        foreignKeyName: "listing_types_sub_category_id_fkey"
                        columns: ["sub_category_id"]
                        isOneToOne: false
                        referencedRelation: "sub_categories"
                        referencedColumns: ["id"]
                    },
                ]
            }
            listings: {
                Row: {
                    ad_type: string | null
                    address: string | null
                    attributes: Json | null
                    boost_plan: string | null
                    category_id: string | null
                    city: string | null
                    contact_email: string | null
                    contact_name: string | null
                    contact_phone: string | null
                    created_at: string | null
                    currency: string | null
                    description: string | null
                    for_sale_by: string | null
                    hide_phone_on_ad: boolean | null
                    id: string
                    images: string[] | null
                    item_condition: string | null
                    latitude: number | null
                    listing_type_id: number | null
                    longitude: number | null
                    postal_code: string | null
                    price: number | null
                    price_type: string | null
                    province_code: string | null
                    status: string | null
                    sub_category_id: number | null
                    sub_category_label: string | null
                    sub_item_label: string | null
                    tags: string[] | null
                    title: string
                    user_id: string | null
                    youtube_video_url: string | null
                    website_url: string | null
                    boost_expires_at: string | null
                    views_count: number | null
                    impressions_count: number | null
                    chats_count: number | null
                }
                Insert: {
                    ad_type?: string | null
                    address?: string | null
                    attributes?: Json | null
                    boost_plan?: string | null
                    category_id?: string | null
                    city?: string | null
                    contact_email?: string | null
                    contact_name?: string | null
                    contact_phone?: string | null
                    created_at?: string | null
                    currency?: string | null
                    description?: string | null
                    for_sale_by?: string | null
                    hide_phone_on_ad?: boolean | null
                    id?: string
                    images?: string[] | null
                    item_condition?: string | null
                    latitude?: number | null
                    listing_type_id?: number | null
                    longitude?: number | null
                    postal_code?: string | null
                    price?: number | null
                    price_type?: string | null
                    province_code?: string | null
                    status?: string | null
                    sub_category_id?: number | null
                    sub_category_label?: string | null
                    sub_item_label?: string | null
                    tags?: string[] | null
                    title: string
                    user_id?: string | null
                    youtube_video_url?: string | null
                    website_url?: string | null
                    boost_expires_at?: string | null
                    views_count?: number | null
                    impressions_count?: number | null
                    chats_count?: number | null
                }
                Update: {
                    ad_type?: string | null
                    address?: string | null
                    attributes?: Json | null
                    boost_plan?: string | null
                    category_id?: string | null
                    city?: string | null
                    contact_email?: string | null
                    contact_name?: string | null
                    contact_phone?: string | null
                    created_at?: string | null
                    currency?: string | null
                    description?: string | null
                    for_sale_by?: string | null
                    hide_phone_on_ad?: boolean | null
                    id?: string
                    images?: string[] | null
                    item_condition?: string | null
                    latitude?: number | null
                    listing_type_id?: number | null
                    longitude?: number | null
                    postal_code?: string | null
                    price?: number | null
                    price_type?: string | null
                    province_code?: string | null
                    status?: string | null
                    sub_category_id?: number | null
                    sub_category_label?: string | null
                    sub_item_label?: string | null
                    tags?: string[] | null
                    title?: string
                    user_id?: string | null
                    youtube_video_url?: string | null
                    website_url?: string | null
                    boost_expires_at?: string | null
                    views_count?: number | null
                    impressions_count?: number | null
                    chats_count?: number | null
                }
                Relationships: [
                    {
                        foreignKeyName: "listings_category_id_fkey"
                        columns: ["category_id"]
                        isOneToOne: false
                        referencedRelation: "categories"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "listings_listing_type_id_fkey"
                        columns: ["listing_type_id"]
                        isOneToOne: false
                        referencedRelation: "listing_types"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "listings_sub_category_id_fkey"
                        columns: ["sub_category_id"]
                        isOneToOne: false
                        referencedRelation: "sub_categories"
                        referencedColumns: ["id"]
                    },
                ]
            }
            premium_plans: {
                Row: {
                    id: string
                    label: string
                    price: number
                    duration_days: number
                    description: string | null
                    is_active: boolean | null
                    created_at: string | null
                }
                Insert: {
                    id: string
                    label: string
                    price: number
                    duration_days: number
                    description?: string | null
                    is_active?: boolean | null
                    created_at?: string | null
                }
                Update: {
                    id?: string
                    label?: string
                    price?: number
                    duration_days?: number
                    description?: string | null
                    is_active?: boolean | null
                    created_at?: string | null
                }
                Relationships: []
            }
            locations: {
                Row: {
                    code: string
                    created_at: string | null
                    id: string
                    is_active: boolean | null
                    name: string
                }
                Insert: {
                    code: string
                    created_at?: string | null
                    id?: string
                    is_active?: boolean | null
                    name: string
                }
                Update: {
                    code?: string
                    created_at?: string | null
                    id?: string
                    is_active?: boolean | null
                    name?: string
                }
                Relationships: []
            }
            profiles: {
                Row: {
                    avatar_url: string | null
                    created_at: string | null
                    full_name: string | null
                    id: string
                    phone: string | null
                    updated_at: string | null
                    is_verified: boolean | null
                    is_admin: boolean | null
                }
                Insert: {
                    avatar_url?: string | null
                    created_at?: string | null
                    full_name?: string | null
                    id: string
                    phone?: string | null
                    updated_at?: string | null
                    is_verified?: boolean
                    is_admin?: boolean
                }
                Update: {
                    avatar_url?: string | null
                    created_at?: string | null
                    full_name?: string | null
                    id?: string
                    phone?: string | null
                    updated_at?: string | null
                    is_verified?: boolean
                    is_admin?: boolean
                }
                Relationships: []
            }
            sub_categories: {
                Row: {
                    category_id: string
                    id: number
                    label: string
                }
                Insert: {
                    category_id: string
                    id?: number
                    label: string
                }
                Update: {
                    category_id?: string
                    id?: number
                    label?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "sub_categories_category_id_fkey"
                        columns: ["category_id"]
                        isOneToOne: false
                        referencedRelation: "categories"
                        referencedColumns: ["id"]
                    },
                ]
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            increment_views: {
                Args: {
                    listing_id: string
                }
                Returns: undefined
            }
            increment_impressions: {
                Args: {
                    listing_ids: string[]
                }
                Returns: undefined
            }
            increment_chats: {
                Args: {
                    listing_id: string
                }
                Returns: undefined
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

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
    PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
    TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
    ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
            Row: infer R
        }
    ? R
    : never
    : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
            Row: infer R
        }
    ? R
    : never
    : never

export type TablesInsert<
    PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
    TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
    ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
        Insert: infer I
    }
    ? I
    : never
    : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
    }
    ? I
    : never
    : never

export type TablesUpdate<
    PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
    TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
    ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
        Update: infer U
    }
    ? U
    : never
    : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
    }
    ? U
    : never
    : never

export type Enums<
    PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
    EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
    ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
    : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
    PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
    CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
        schema: keyof Database
    }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
    ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
    : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never
