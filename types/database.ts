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
      profiles: {
        Row: {
          id: string
          full_name: string | null
          email: string | null
          phone: string | null
          role: string
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          email?: string | null
          phone?: string | null
          role?: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          email?: string | null
          phone?: string | null
          role?: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          short_description: string | null
          price: number
          compare_at_price: number | null
          cost_price: number | null
          sku: string | null
          category_id: string | null
          is_active: boolean
          is_featured: boolean
          stock_quantity: number
          weight_grams: number | null
          material: string | null
          care_instructions: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          short_description?: string | null
          price: number
          compare_at_price?: number | null
          cost_price?: number | null
          sku?: string | null
          category_id?: string | null
          is_active?: boolean
          is_featured?: boolean
          stock_quantity?: number
          weight_grams?: number | null
          material?: string | null
          care_instructions?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          short_description?: string | null
          price?: number
          compare_at_price?: number | null
          cost_price?: number | null
          sku?: string | null
          category_id?: string | null
          is_active?: boolean
          is_featured?: boolean
          stock_quantity?: number
          weight_grams?: number | null
          material?: string | null
          care_instructions?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          url: string
          alt_text: string | null
          sort_order: number
          is_primary: boolean
        }
        Insert: {
          id?: string
          product_id: string
          url: string
          alt_text?: string | null
          sort_order?: number
          is_primary?: boolean
        }
        Update: {
          id?: string
          product_id?: string
          url?: string
          alt_text?: string | null
          sort_order?: number
          is_primary?: boolean
        }
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          size: string | null
          color: string | null
          sku: string | null
          price_override: number | null
          stock_quantity: number
          is_active: boolean
        }
        Insert: {
          id?: string
          product_id: string
          size?: string | null
          color?: string | null
          sku?: string | null
          price_override?: number | null
          stock_quantity?: number
          is_active?: boolean
        }
        Update: {
          id?: string
          product_id?: string
          size?: string | null
          color?: string | null
          sku?: string | null
          price_override?: number | null
          stock_quantity?: number
          is_active?: boolean
        }
      }
      collections: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          hero_image_url: string | null
          is_active: boolean
          sort_order: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          hero_image_url?: string | null
          is_active?: boolean
          sort_order?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          hero_image_url?: string | null
          is_active?: boolean
          sort_order?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      collection_products: {
        Row: {
          collection_id: string
          product_id: string
          sort_order: number | null
        }
        Insert: {
          collection_id: string
          product_id: string
          sort_order?: number | null
        }
        Update: {
          collection_id?: string
          product_id?: string
          sort_order?: number | null
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          image_url: string | null
          sort_order: number | null
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          image_url?: string | null
          sort_order?: number | null
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          image_url?: string | null
          sort_order?: number | null
        }
      }
      cart_items: {
        Row: {
          id: string
          user_id: string | null
          session_id: string | null
          product_id: string
          variant_id: string | null
          quantity: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          session_id?: string | null
          product_id: string
          variant_id?: string | null
          quantity?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          session_id?: string | null
          product_id?: string
          variant_id?: string | null
          quantity?: number
          created_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          order_number: string
          user_id: string | null
          email: string
          address_id: string | null
          shipping_address: Json
          billing_address: Json | null
          subtotal: number
          shipping_fee: number
          discount_amount: number
          total: number
          payment_method: string | null
          payment_status: string
          order_status: string
          safepay_token: string | null
          safepay_transaction_id: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_number?: string
          user_id?: string | null
          email: string
          address_id?: string | null
          shipping_address: Json
          billing_address?: Json | null
          subtotal: number
          shipping_fee?: number
          discount_amount?: number
          total: number
          payment_method?: string | null
          payment_status?: string
          order_status?: string
          safepay_token?: string | null
          safepay_transaction_id?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_number?: string
          user_id?: string | null
          email?: string
          address_id?: string | null
          shipping_address?: Json
          billing_address?: Json | null
          subtotal?: number
          shipping_fee?: number
          discount_amount?: number
          total?: number
          payment_method?: string | null
          payment_status?: string
          order_status?: string
          safepay_token?: string | null
          safepay_transaction_id?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          variant_id: string | null
          product_name: string
          variant_label: string | null
          price: number
          quantity: number
          subtotal: number
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          variant_id?: string | null
          product_name: string
          variant_label?: string | null
          price: number
          quantity: number
          subtotal: number
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          variant_id?: string | null
          product_name?: string
          variant_label?: string | null
          price?: number
          quantity?: number
          subtotal?: number
        }
      }
      addresses: {
        Row: {
          id: string
          user_id: string
          label: string
          full_name: string
          phone: string | null
          address_line1: string
          address_line2: string | null
          city: string
          state: string | null
          postal_code: string | null
          country: string
          is_default: boolean
        }
        Insert: {
          id?: string
          user_id: string
          label?: string
          full_name: string
          phone?: string | null
          address_line1: string
          address_line2?: string | null
          city: string
          state?: string | null
          postal_code?: string | null
          country?: string
          is_default?: boolean
        }
        Update: {
          id?: string
          user_id?: string
          label?: string
          full_name?: string
          phone?: string | null
          address_line1?: string
          address_line2?: string | null
          city?: string
          state?: string | null
          postal_code?: string | null
          country?: string
          is_default?: boolean
        }
      }
      reviews: {
        Row: {
          id: string
          product_id: string
          user_id: string
          rating: number
          title: string | null
          body: string | null
          is_verified: boolean
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          user_id: string
          rating: number
          title?: string | null
          body?: string | null
          is_verified?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          user_id?: string
          rating?: number
          title?: string | null
          body?: string | null
          is_verified?: boolean
          created_at?: string
        }
      }
      newsletter_subscribers: {
        Row: {
          id: string
          email: string
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
  }
}
