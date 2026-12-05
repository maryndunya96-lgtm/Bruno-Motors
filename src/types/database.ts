export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'customer' | 'admin';
export type VehiclePurpose = 'hire' | 'sale' | 'both';
export type VehicleListingStatus = 'draft' | 'published' | 'reserved' | 'sold' | 'archived';
export type Transmission = 'automatic' | 'manual';
export type FuelType = 'petrol' | 'diesel' | 'hybrid' | 'electric';
export type RentalStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'active'
  | 'completed'
  | 'cancelled';
export type SalesEnquiryStatus =
  | 'new'
  | 'contacted'
  | 'negotiating'
  | 'reserved'
  | 'completed'
  | 'closed';
export type RepairStatus =
  | 'pending'
  | 'quoted'
  | 'approved'
  | 'in_progress'
  | 'completed'
  | 'cancelled';
export type PaymentMethod = 'cash' | 'bank_transfer' | 'airtel_money' | 'tnm_mpamba';
export type PaymentStatus = 'pending' | 'verified' | 'rejected';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string | null;
          phone: string | null;
          avatar_url: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          email?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          updated_at?: string;
        };
        Relationships: [];
      };
      vehicles: {
        Row: {
          id: string;
          make: string;
          model: string;
          year: number;
          mileage: number;
          transmission: Transmission;
          fuel_type: FuelType;
          seats: number;
          doors: number;
          color: string | null;
          registration_number: string | null;
          purpose: VehiclePurpose;
          listing_status: VehicleListingStatus;
          is_available: boolean;
          is_featured: boolean;
          daily_rate: number | null;
          sale_price: number | null;
          description: string | null;
          features: string[];
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          make: string;
          model: string;
          year: number;
          mileage?: number;
          transmission: Transmission;
          fuel_type: FuelType;
          seats?: number;
          doors?: number;
          color?: string | null;
          registration_number?: string | null;
          purpose: VehiclePurpose;
          listing_status?: VehicleListingStatus;
          is_available?: boolean;
          is_featured?: boolean;
          daily_rate?: number | null;
          sale_price?: number | null;
          description?: string | null;
          features?: string[];
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          make?: string;
          model?: string;
          year?: number;
          mileage?: number;
          transmission?: Transmission;
          fuel_type?: FuelType;
          seats?: number;
          doors?: number;
          color?: string | null;
          registration_number?: string | null;
          purpose?: VehiclePurpose;
          listing_status?: VehicleListingStatus;
          is_available?: boolean;
          is_featured?: boolean;
          daily_rate?: number | null;
          sale_price?: number | null;
          description?: string | null;
          features?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      vehicle_images: {
        Row: {
          id: string;
          vehicle_id: string;
          storage_path: string;
          url: string;
          sort_order: number;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          vehicle_id: string;
          storage_path: string;
          url: string;
          sort_order?: number;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          sort_order?: number;
          is_primary?: boolean;
          url?: string;
        };
        Relationships: [];
      };
      rental_bookings: {
        Row: {
          id: string;
          booking_ref: string;
          customer_id: string;
          vehicle_id: string;
          pickup_date: string;
          return_date: string;
          pickup_location: string;
          return_location: string;
          days: number;
          daily_rate: number;
          total_amount: number;
          status: RentalStatus;
          customer_notes: string | null;
          admin_notes: string | null;
          approved_at: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_ref?: string;
          customer_id: string;
          vehicle_id: string;
          pickup_date: string;
          return_date: string;
          pickup_location: string;
          return_location: string;
          days?: number;
          daily_rate?: number;
          total_amount?: number;
          status?: RentalStatus;
          customer_notes?: string | null;
          admin_notes?: string | null;
        };
        Update: {
          status?: RentalStatus;
          admin_notes?: string | null;
          approved_at?: string | null;
          completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      sales_enquiries: {
        Row: {
          id: string;
          reference: string;
          customer_id: string;
          vehicle_id: string;
          message: string;
          contact_phone: string;
          offered_price: number | null;
          status: SalesEnquiryStatus;
          admin_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reference?: string;
          customer_id: string;
          vehicle_id: string;
          message: string;
          contact_phone: string;
          offered_price?: number | null;
          status?: SalesEnquiryStatus;
          admin_notes?: string | null;
        };
        Update: {
          status?: SalesEnquiryStatus;
          admin_notes?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          category: string;
          base_price_from: number | null;
          estimated_duration: string | null;
          image_url: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description: string;
          category?: string;
          base_price_from?: number | null;
          estimated_duration?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string;
          category?: string;
          base_price_from?: number | null;
          estimated_duration?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      repair_bookings: {
        Row: {
          id: string;
          reference: string;
          customer_id: string;
          service_id: string;
          vehicle_registration: string;
          vehicle_make: string;
          vehicle_model: string;
          description: string;
          preferred_date: string;
          status: RepairStatus;
          quotation_amount: number | null;
          quotation_notes: string | null;
          admin_notes: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reference?: string;
          customer_id: string;
          service_id: string;
          vehicle_registration: string;
          vehicle_make: string;
          vehicle_model: string;
          description: string;
          preferred_date: string;
          status?: RepairStatus;
          quotation_amount?: number | null;
          quotation_notes?: string | null;
          admin_notes?: string | null;
        };
        Update: {
          status?: RepairStatus;
          quotation_amount?: number | null;
          quotation_notes?: string | null;
          admin_notes?: string | null;
          completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      repair_images: {
        Row: {
          id: string;
          repair_id: string;
          storage_path: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          repair_id: string;
          storage_path: string;
          created_at?: string;
        };
        Update: {
          storage_path?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          reference: string;
          customer_id: string;
          rental_booking_id: string | null;
          repair_booking_id: string | null;
          sales_enquiry_id: string | null;
          amount: number;
          method: PaymentMethod;
          status: PaymentStatus;
          notes: string | null;
          admin_notes: string | null;
          verified_by: string | null;
          verified_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reference: string;
          customer_id: string;
          rental_booking_id?: string | null;
          repair_booking_id?: string | null;
          sales_enquiry_id?: string | null;
          amount: number;
          method: PaymentMethod;
          status?: PaymentStatus;
          notes?: string | null;
          admin_notes?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
        };
        Update: {
          status?: PaymentStatus;
          admin_notes?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          body: string;
          type: string;
          entity_type: string | null;
          entity_id: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          body: string;
          type?: string;
          entity_type?: string | null;
          entity_id?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          is_read?: boolean;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          customer_id: string;
          vehicle_id: string | null;
          rating: number;
          comment: string;
          is_published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          vehicle_id?: string | null;
          rating: number;
          comment: string;
          is_published?: boolean;
        };
        Update: {
          rating?: number;
          comment?: string;
          is_published?: boolean;
        };
        Relationships: [];
      };
      company_settings: {
        Row: {
          id: number;
          company_name: string;
          tagline: string;
          logo_url: string | null;
          phone: string | null;
          whatsapp: string | null;
          email: string | null;
          address: string | null;
          bank_details: string | null;
          airtel_money: string | null;
          tnm_mpamba: string | null;
          currency: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          company_name?: string;
          tagline?: string;
          logo_url?: string | null;
          phone?: string | null;
          whatsapp?: string | null;
          email?: string | null;
          address?: string | null;
          bank_details?: string | null;
          airtel_money?: string | null;
          tnm_mpamba?: string | null;
          currency?: string;
        };
        Update: {
          company_name?: string;
          tagline?: string;
          logo_url?: string | null;
          phone?: string | null;
          whatsapp?: string | null;
          email?: string | null;
          address?: string | null;
          bank_details?: string | null;
          airtel_money?: string | null;
          tnm_mpamba?: string | null;
          currency?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      create_rental_booking: {
        Args: {
          p_vehicle_id: string;
          p_pickup_date: string;
          p_return_date: string;
          p_pickup_location: string;
          p_return_location: string;
          p_notes?: string | null;
        };
        Returns: string;
      };
      admin_update_rental_status: {
        Args: {
          p_booking_id: string;
          p_status: RentalStatus;
          p_admin_notes?: string | null;
        };
        Returns: undefined;
      };
      admin_verify_payment: {
        Args: {
          p_payment_id: string;
          p_status: PaymentStatus;
          p_admin_notes?: string | null;
        };
        Returns: undefined;
      };
      admin_send_quotation: {
        Args: {
          p_repair_id: string;
          p_amount: number;
          p_notes?: string | null;
        };
        Returns: undefined;
      };
      admin_update_repair_status: {
        Args: {
          p_repair_id: string;
          p_status: RepairStatus;
          p_admin_notes?: string | null;
        };
        Returns: undefined;
      };
      cancel_my_rental: {
        Args: { p_booking_id: string };
        Returns: undefined;
      };
      cancel_my_repair: {
        Args: { p_repair_id: string };
        Returns: undefined;
      };
      close_my_enquiry: {
        Args: { p_enquiry_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
