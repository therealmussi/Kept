export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UserPlan = 'free' | 'family' | 'pro';
export type DocumentType = 'receipt' | 'warranty' | 'invoice' | 'contract' | 'manual' | 'booking' | 'other';
export type DocumentStatus = 'uploaded' | 'processing' | 'needs_review' | 'confirmed' | 'failed';
export type ReminderKind = 'warranty_end' | 'return_window' | 'renewal' | 'custom';
export type ReminderStatus = 'active' | 'done' | 'dismissed';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          locale: string;
          plan: UserPlan;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          locale?: string;
          plan?: UserPlan;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          locale?: string;
          plan?: UserPlan;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          doc_type: DocumentType;
          status: DocumentStatus;
          merchant: string | null;
          product_name: string | null;
          purchase_date: string | null;
          amount_cents: number | null;
          currency: string | null;
          notes: string | null;
          extracted_text: string | null;
          search_vector: unknown;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          doc_type?: DocumentType;
          status?: DocumentStatus;
          merchant?: string | null;
          product_name?: string | null;
          purchase_date?: string | null;
          amount_cents?: number | null;
          currency?: string | null;
          notes?: string | null;
          extracted_text?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          doc_type?: DocumentType;
          status?: DocumentStatus;
          merchant?: string | null;
          product_name?: string | null;
          purchase_date?: string | null;
          amount_cents?: number | null;
          currency?: string | null;
          notes?: string | null;
          extracted_text?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'documents_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      document_files: {
        Row: {
          id: string;
          document_id: string;
          user_id: string;
          storage_path: string;
          mime_type: string | null;
          size_bytes: number | null;
          page_count: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          user_id: string;
          storage_path: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          page_count?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          user_id?: string;
          storage_path?: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          page_count?: number | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'document_files_document_id_fkey';
            columns: ['document_id'];
            referencedRelation: 'documents';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'document_files_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      reminders: {
        Row: {
          id: string;
          user_id: string;
          document_id: string;
          kind: ReminderKind;
          due_date: string;
          status: ReminderStatus;
          notify_days_before: number[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          document_id: string;
          kind?: ReminderKind;
          due_date: string;
          status?: ReminderStatus;
          notify_days_before?: number[];
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          document_id?: string;
          kind?: ReminderKind;
          due_date?: string;
          status?: ReminderStatus;
          notify_days_before?: number[];
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'reminders_document_id_fkey';
            columns: ['document_id'];
            referencedRelation: 'documents';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reminders_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      categories: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          icon: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          name: string;
          icon?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          name?: string;
          icon?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'categories_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      document_categories: {
        Row: {
          document_id: string;
          category_id: string;
          created_at: string;
        };
        Insert: {
          document_id: string;
          category_id: string;
          created_at?: string;
        };
        Update: {
          document_id?: string;
          category_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'document_categories_category_id_fkey';
            columns: ['category_id'];
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'document_categories_document_id_fkey';
            columns: ['document_id'];
            referencedRelation: 'documents';
            referencedColumns: ['id'];
          },
        ];
      };
      ai_extractions: {
        Row: {
          id: string;
          document_id: string;
          raw_json: Json;
          model: string | null;
          confidence: number | null;
          confirmed_by_user: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          raw_json: Json;
          model?: string | null;
          confidence?: number | null;
          confirmed_by_user?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          raw_json?: Json;
          model?: string | null;
          confidence?: number | null;
          confirmed_by_user?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'ai_extractions_document_id_fkey';
            columns: ['document_id'];
            referencedRelation: 'documents';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_plan: UserPlan;
      document_type: DocumentType;
      document_status: DocumentStatus;
      reminder_kind: ReminderKind;
      reminder_status: ReminderStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Document = Database['public']['Tables']['documents']['Row'];
export type Reminder = Database['public']['Tables']['reminders']['Row'];
