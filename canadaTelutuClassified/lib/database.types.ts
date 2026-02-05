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
                    id: string
                    title: string
                    description: string | null
                    price: number | null
                    currency: string | null
                    price_type: string | null
                    category_id: string | null
                    sub_category_label: string | null
                    sub_item_label: string | null
                    ad_type: string | null
                    for_sale_by: string | null
                    item_condition: string | null
                    contact_name: string | null
                    contact_phone: string | null
                    contact_email: string | null
                    hide_phone_on_ad: boolean | null
                    city: string | null
                    province_code: string | null
                    postal_code: string | null
                    latitude: number | null
                    longitude: number | null
                    user_id: string | null
                    images: string[] | null
                    tags: string[] | null
                    youtube_video_url: string | null
                    website_url: string | null
                    attributes: Json | null
                    boost_plan: string | null
                    status: string | null
                    listing_type_id: number | null
                    sub_category_id: number | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: string
                    title: string
                    description?: string | null
                    price?: number | null
                    currency?: string | null
                    price_type?: string | null
                    category_id?: string | null
                    sub_category_label?: string | null
                    sub_item_label?: string | null
                    ad_type?: string | null
                    for_sale_by?: string | null
                    item_condition?: string | null
                    contact_name?: string | null
                    contact_phone?: string | null
                    contact_email?: string | null
                    hide_phone_on_ad?: boolean | null
                    city?: string | null
                    province_code?: string | null
                    postal_code?: string | null
                    latitude?: number | null
                    longitude?: number | null
                    user_id?: string | null
                    images?: string[] | null
                    tags?: string[] | null
                    youtube_video_url?: string | null
                    website_url?: string | null
                    attributes?: Json | null
                    boost_plan?: string | null
                    status?: string | null
                    listing_type_id?: number | null
                    sub_category_id?: number | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    title?: string
                    description?: string | null
                    price?: number | null
                    currency?: string | null
                    price_type?: string | null
                    category_id?: string | null
                    sub_category_label?: string | null
                    sub_item_label?: string | null
                    ad_type?: string | null
                    for_sale_by?: string | null
                    item_condition?: string | null
                    contact_name?: string | null
                    contact_phone?: string | null
                    contact_email?: string | null
                    hide_phone_on_ad?: boolean | null
                    city?: string | null
                    province_code?: string | null
                    postal_code?: string | null
                    latitude?: number | null
                    longitude?: number | null
                    user_id?: string | null
                    images?: string[] | null
                    tags?: string[] | null
                    youtube_video_url?: string | null
                    website_url?: string | null
                    attributes?: Json | null
                    boost_plan?: string | null
                    status?: string | null
                    listing_type_id?: number | null
                    sub_category_id?: number | null
                    created_at?: string | null
                    updated_at?: string | null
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
                    {
                        foreignKeyName: "listings_province_code_fkey"
                        columns: ["province_code"]
                        isOneToOne: false
                        referencedRelation: "locations"
                        referencedColumns: ["code"]
                    },
                ]
            }
            locations: {
                Row: {
                    id: string
                    name: string
                    code: string
                    is_active: boolean
                    created_at: string
                }
                Insert: {
                    id?: string
                    name: string
                    code: string
                    is_active?: boolean
                    created_at?: string
                }
                Update: {
                    id?: string
                    name?: string
                    code?: string
                    is_active?: boolean
                    created_at?: string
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
            profiles: {
                Row: {
                    id: string
                    full_name: string | null
                    phone: string | null
                    avatar_url: string | null
                    updated_at: string | null
                    created_at: string | null
                }
                Insert: {
                    id: string
                    full_name?: string | null
                    phone?: string | null
                    avatar_url?: string | null
                    updated_at?: string | null
                    created_at?: string | null
                }
                Update: {
                    id?: string
                    full_name?: string | null
                    phone?: string | null
                    avatar_url?: string | null
                    updated_at?: string | null
                    created_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "profiles_id_fkey"
                        columns: ["id"]
                        isOneToOne: true
                        referencedRelation: "users"
                        referencedColumns: ["id"]
                    },
                ]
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
            [_ in never]: never
        }
        Enums: {
            [_ in never]: never
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}

type PublicSchema = Database['public']

export type Tables<
    PublicTableNameOrOptions extends
    | keyof (PublicSchema['Tables'] & PublicSchema['Views'])
    | { schema: keyof Database },
    TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions['schema']] extends { Tables: any }
        ? Database[PublicTableNameOrOptions['schema']]['Tables']
        : never) | (Database[PublicTableNameOrOptions['schema']] extends { Views: any }
            ? Database[PublicTableNameOrOptions['schema']]['Views']
            : never)
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
    ? (Database[PublicTableNameOrOptions['schema']] extends { Tables: any }
        ? Database[PublicTableNameOrOptions['schema']]['Tables']
        : never) & (Database[PublicTableNameOrOptions['schema']] extends { Views: any }
            ? Database[PublicTableNameOrOptions['schema']]['Views']
            : never) extends { [key in TableName]: { Row: infer R } }
    ? R
    : never
    : PublicTableNameOrOptions extends keyof (PublicSchema['Tables'] &
        PublicSchema['Views'])
    ? (PublicSchema['Tables'] &
        PublicSchema['Views'])[PublicTableNameOrOptions] extends {
            Row: infer R
        }
    ? R
    : never
    : never

export type TablesInsert<
    PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
    TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions['schema']] extends { Tables: any }
        ? Database[PublicTableNameOrOptions['schema']]['Tables']
        : never)
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
    ? Database[PublicTableNameOrOptions['schema']] extends { Tables: any }
    ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
        Insert: infer I
    }
    ? I
    : never
    : never
    : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Insert: infer I
    }
    ? I
    : never
    : never

export type TablesUpdate<
    PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
    TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions['schema']] extends { Tables: any }
        ? Database[PublicTableNameOrOptions['schema']]['Tables']
        : never)
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
    ? Database[PublicTableNameOrOptions['schema']] extends { Tables: any }
    ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
        Update: infer U
    }
    ? U
    : never
    : never
    : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Update: infer U
    }
    ? U
    : never
    : never

export type Enums<
    PublicEnumNameOrOptions extends
    | keyof PublicSchema['Enums']
    | { schema: keyof Database },
    EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicEnumNameOrOptions['schema']] extends { Enums: any }
        ? Database[PublicEnumNameOrOptions['schema']]['Enums']
        : never)
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
    ? Database[PublicEnumNameOrOptions['schema']] extends { Enums: any }
    ? Database[PublicEnumNameOrOptions['schema']]['Enums'][EnumName]
    : never
    : PublicEnumNameOrOptions extends keyof PublicSchema['Enums']
    ? PublicSchema['Enums'][PublicEnumNameOrOptions]
    : never
