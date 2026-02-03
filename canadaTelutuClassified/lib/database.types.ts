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
                    attributes: Json | null
                    category_id: string | null
                    created_at: string | null
                    currency: string | null
                    description: string | null
                    id: string
                    images: string[] | null
                    listing_type_id: number | null
                    price: number | null
                    status: string | null
                    sub_category_id: number | null
                    title: string
                    user_id: string | null
                }
                Insert: {
                    attributes?: Json | null
                    category_id?: string | null
                    created_at?: string | null
                    currency?: string | null
                    description?: string | null
                    id?: string
                    images?: string[] | null
                    listing_type_id?: number | null
                    price?: number | null
                    status?: string | null
                    sub_category_id?: number | null
                    title: string
                    user_id?: string | null
                }
                Update: {
                    attributes?: Json | null
                    category_id?: string | null
                    created_at?: string | null
                    currency?: string | null
                    description?: string | null
                    id?: string
                    images?: string[] | null
                    listing_type_id?: number | null
                    price?: number | null
                    status?: string | null
                    sub_category_id?: number | null
                    title?: string
                    user_id?: string | null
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
