export type Language = 'mr' | 'hi' | 'en';

export type FontScale = 'normal' | 'large' | 'xl';

export interface User {
  id: string;
  name: string;
  email?: string;
  mobile?: string;
  village?: string;
  district?: string;
  language: Language;
  role: 'user' | 'admin';
  created_at?: string;
}

export interface DiseaseItem {
  id: string;
  slug: string;
  category: string;
  name_mr: string;
  name_hi: string;
  name_en: string;
  intro_mr: string;
  intro_hi: string;
  intro_en: string;
  symptoms_mr: string;
  symptoms_hi: string;
  symptoms_en: string;
  causes_mr: string;
  causes_hi: string;
  causes_en: string;
  prevention_mr: string;
  prevention_hi: string;
  prevention_en: string;
  guidance_mr: string;
  guidance_hi: string;
  guidance_en: string;
  consult_mr: string;
  consult_hi: string;
  consult_en: string;
  first_aid_mr: string;
  first_aid_hi: string;
  first_aid_en: string;
  not_to_do_mr: string;
  not_to_do_hi: string;
  not_to_do_en: string;
  source: string;
  updated_at: string;
}

export interface ArticleItem {
  id: string;
  category: string;
  title_mr: string;
  title_hi: string;
  title_en: string;
  summary_mr: string;
  summary_hi: string;
  summary_en: string;
  content_mr: string;
  content_hi: string;
  content_en: string;
  image_url: string;
  resource_type: string;
  downloadable_text_mr: string;
  downloadable_text_hi: string;
  downloadable_text_en: string;
  read_minutes: number;
  updated_at: string;
}

export interface FacilityItem {
  id: string;
  type: string;
  name_mr: string;
  name_hi: string;
  name_en: string;
  city: string;
  locality: string;
  district: string;
  taluka: string;
  address_mr: string;
  address_hi: string;
  address_en: string;
  phone: string;
  timings: string;
  services_mr: string;
  services_hi: string;
  services_en: string;
  emergency_24x7: number;
  lat: number | null;
  lng: number | null;
  coords_verified: number;
  distance_km?: number | null;
}

export interface SchemeItem {
  id: string;
  category: string;
  name_mr: string;
  name_hi: string;
  name_en: string;
  purpose_mr: string;
  purpose_hi: string;
  purpose_en: string;
  eligibility_mr: string;
  eligibility_hi: string;
  eligibility_en: string;
  benefits_mr: string;
  benefits_hi: string;
  benefits_en: string;
  documents_mr: string;
  documents_hi: string;
  documents_en: string;
  apply_mr: string;
  apply_hi: string;
  apply_en: string;
  helpline: string;
  official_url: string;
}

export interface FeedbackItem {
  id: string;
  type: string;
  name: string;
  contact: string;
  village: string;
  subject: string;
  message: string;
  consent_given: number;
  status: 'pending' | 'reviewed' | 'resolved';
  admin_note: string;
  created_at: string;
}

export interface SiteContent {
  announcement_mr: string;
  announcement_hi: string;
  announcement_en: string;
  hero_title_mr: string;
  hero_title_hi: string;
  hero_title_en: string;
  hero_subtitle_mr: string;
  hero_subtitle_hi: string;
  hero_subtitle_en: string;
  thoughts: Array<{ mr: string; hi: string; en: string }>;
}

export interface AdminOverview {
  counts: {
    users: number;
    diseases: number;
    articles: number;
    facilities: number;
    schemes: number;
    feedback: number;
    pendingFeedback: number;
  };
  users: User[];
  feedback: FeedbackItem[];
}
