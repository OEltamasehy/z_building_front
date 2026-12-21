/**
 * Shapes of z_building_backend's super admin API (/api/v1/admin/, backoffice/serializers.py).
 * snake_case, like the serializers. Ids are UUID strings (FAQ items, pages, reports and
 * audit events use integers).
 */

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export type Id = string;

export interface UserRef {
  id: Id;
  name: string;
  phone: string;
  email: string | null;
  avatar: string | null;
  is_superuser: boolean;
  /** Same initials and colour as the person's avatar in the app. */
  initials?: string;
  color?: string;
}

export interface CompanyRef {
  id: Id;
  name: string;
  kind: OrgKind;
  logo: string | null;
  verified: boolean;
  status: CompanyStatus;
  initials?: string;
  color?: string;
}

// ── Users ────────────────────────────────────────────────────────────────────

export type UserStatus = 'active' | 'inactive' | 'pending_verification';
export type AccountType = 'individual' | 'company';

export interface AdminUser {
  id: Id;
  name: string;
  initials: string;
  color: string;
  name_ar: string;
  name_en: string;
  phone: string;
  email: string | null;
  account_type: AccountType;
  status: UserStatus;
  verified: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  city: string;
  title_ar: string;
  title_en: string;
  specialty_ar: string;
  specialty_en: string;
  bio_ar: string;
  bio_en: string;
  years_experience: number;
  skills: string[];
  roles: string[];
  interests: string[];
  language: 'ar' | 'en';
  avatar: string | null;
  company: CompanyRef | null;
  connections_count: number;
  followers_count: number;
  invite_code: string | null;
  date_joined: string;
  last_login: string | null;
  last_seen_at: string | null;
  phone_verified_at: string | null;
  deleted_at: string | null;
  demo: boolean;
}

export type UserWrite = Partial<
  Pick<
    AdminUser,
    | 'name_ar' | 'name_en' | 'phone' | 'email' | 'status' | 'verified' | 'is_staff' | 'is_superuser' | 'city'
    | 'title_ar' | 'title_en' | 'specialty_ar' | 'specialty_en' | 'bio_ar' | 'bio_en' | 'years_experience'
    | 'skills' | 'roles' | 'interests' | 'language'
  >
> & { password?: string; phone_verified?: boolean };

// ── Companies ────────────────────────────────────────────────────────────────

export type OrgKind = 'developer' | 'contractor' | 'subcontractor' | 'factory' | 'supplier' | 'consultant';
export type CompanyStatus = 'active' | 'suspended';

export interface CompanyMemberRow {
  role: 'owner' | 'admin' | 'member';
  since: string;
  user: UserRef | null;
}

export interface AdminCompany {
  id: Id;
  name: string;
  initials: string;
  color: string;
  name_ar: string;
  name_en: string;
  tagline_ar: string;
  tagline_en: string;
  about_ar: string;
  about_en: string;
  kind: OrgKind;
  layer: string;
  city: string;
  address_ar: string;
  address_en: string;
  lat: number | null;
  lng: number | null;
  phone: string;
  email: string;
  website: string;
  commercial_register: string;
  employees_count: number | null;
  founded_year: number | null;
  specialties: string[];
  certificates: string[];
  branches: string[];
  verified: boolean;
  verified_at: string | null;
  status: CompanyStatus;
  is_personal: boolean;
  owner: UserRef | null;
  logo: string | null;
  cover: string | null;
  followers_count: number;
  reviews_count: number;
  rating: number;
  members: CompanyMemberRow[] | null;
  created_at: string;
  demo: boolean;
}

// ── Moderated content ────────────────────────────────────────────────────────

export interface AdminPost {
  id: Id;
  kind: string;
  text: string;
  text_ar: string;
  text_en: string;
  author: UserRef | null;
  company: CompanyRef | null;
  visibility: 'public' | 'network';
  status: 'published' | 'removed';
  media: string[];
  likes_count: number;
  comments_count: number;
  shares_count: number;
  created_at: string;
  edited_at: string | null;
}

export interface AdminComment {
  id: Id;
  post: Id;
  post_text: string;
  text: string;
  author: UserRef | null;
  status: 'published' | 'removed';
  likes_count: number;
  created_at: string;
}

export interface AdminListing {
  id: Id;
  title: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  seller: CompanyRef | null;
  created_by: UserRef | null;
  category: number;
  category_name: string;
  condition: string;
  listing_type: 'sale' | 'rent';
  price: string | null;
  rent_per_day: string | null;
  currency: string;
  price_mode: string;
  quantity: string | null;
  unit_ar: string;
  unit_en: string;
  city: string;
  status: 'active' | 'sold' | 'archived' | 'removed';
  featured: boolean;
  image: string | null;
  views_count: number;
  saves_count: number;
  offers_count: number;
  created_at: string;
}

export interface AdminRequest {
  id: Id;
  title: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  author: UserRef | null;
  company: CompanyRef | null;
  category: number;
  category_name: string;
  quantity: string | null;
  unit_ar: string;
  unit_en: string;
  city: string;
  need_by: string | null;
  closes_at: string;
  status: 'open' | 'closed' | 'awarded' | 'removed';
  offers_count: number;
  created_at: string;
}

export interface AdminTender {
  id: Id;
  title: string;
  title_ar: string;
  title_en: string;
  scope_ar: string;
  scope_en: string;
  owner: CompanyRef | null;
  created_by: UserRef | null;
  package_ar: string;
  package_en: string;
  city: string;
  deadline: string;
  site_visit_at: string | null;
  estimated_value_ar: string;
  estimated_value_en: string;
  status: 'published' | 'closed' | 'cancelled' | 'removed';
  interests_count: number;
  saves_count: number;
  created_at: string;
}

export interface AdminJob {
  id: Id;
  title: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  company: CompanyRef | null;
  employment_type: string;
  city: string;
  experience_ar: string;
  experience_en: string;
  salary_ar: string;
  salary_en: string;
  status: 'open' | 'closed' | 'removed';
  applicants_count: number;
  created_at: string;
}

export type LibraryStatus = 'pending' | 'published' | 'rejected';

export interface AdminLibraryItem {
  id: Id;
  title: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  section: 'library' | 'bim';
  category: number;
  file_type: string;
  file: string | null;
  url: string;
  size_bytes: number;
  status: LibraryStatus;
  review_note: string;
  uploaded_by: UserRef | null;
  source_company: CompanyRef | null;
  downloads_count: number;
  created_at: string;
}

// ── Content the super admin owns ─────────────────────────────────────────────

export type EventKind = 'expo' | 'conference' | 'workshop' | 'webinar' | 'site_tour';
export type EventStatus = 'published' | 'cancelled' | 'draft';

export interface AdminEvent {
  id: Id;
  title: string;
  kind: EventKind;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  starts_at: string;
  ends_at: string;
  venue_ar: string;
  venue_en: string;
  city: string;
  lat: number | null;
  lng: number | null;
  online: boolean;
  organizer_ar: string;
  organizer_en: string;
  organizer_company: CompanyRef | null;
  image: string | null;
  url: string;
  tags: string[];
  status: EventStatus;
  attendees_count: number;
  created_at: string;
}

export interface FaqItem {
  id: number;
  category_ar: string;
  category_en: string;
  question_ar: string;
  question_en: string;
  answer_ar: string;
  answer_en: string;
  position: number;
  active: boolean;
}

export interface ContentPage {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  body_ar: string;
  body_en: string;
  created_at: string;
  updated_at: string;
}

/** `GET /api/v1/pages/<slug>/` — the public read of a page (no sign-in), each text as `{ar, en}`. */
export interface PublicPage {
  slug: string;
  title: Bi;
  body: Bi;
  updated_at: string;
}

export type PriceSource = 'official' | 'distributor' | 'market';

export interface PriceIndex {
  id: Id;
  product: string;
  product_ar: string;
  product_en: string;
  spec_ar: string;
  spec_en: string;
  group: number;
  price: string;
  currency: string;
  unit_ar: string;
  unit_en: string;
  source: PriceSource;
  source_name_ar: string;
  source_name_en: string;
  source_company: CompanyRef | null;
  basis_ar: string;
  basis_en: string;
  location_name_ar: string;
  location_name_en: string;
  market_category: number | null;
  market_keywords: string[];
  market_sample_size: number;
  price_updated_at: string;
  active: boolean;
  position: number;
  created_at: string;
}

// ── Moderation and support ───────────────────────────────────────────────────

export type ReportStatus = 'open' | 'actioned' | 'dismissed';

export interface AdminReport {
  id: number;
  target_type: string;
  target_id: string;
  target: { exists: boolean; label: string; status: string } | null;
  reports_on_target: number;
  reason: 'spam' | 'misleading' | 'offensive' | 'other';
  note: string;
  status: ReportStatus;
  reporter: UserRef | null;
  reviewed_by: UserRef | null;
  reviewed_at: string | null;
  created_at: string;
}

export type TicketStatus = 'open' | 'answered' | 'closed';

export interface SupportTicket {
  id: Id;
  kind: 'contact' | 'problem' | 'feedback' | 'account';
  subject: string;
  message: string;
  attachment: string | null;
  app_version: string;
  device: string;
  status: TicketStatus;
  reply: string;
  replied_at: string | null;
  user: UserRef | null;
  created_at: string;
}

export interface AuditEvent {
  id: number;
  created_at: string;
  action: string;
  action_label: string;
  actor: UserRef | null;
  actor_label: string;
  target_type: string;
  target_id: string;
  ip: string | null;
  user_agent: string;
  request_id: string;
  meta: Record<string, unknown>;
}

// ── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardData {
  totals: {
    users: number;
    active_users: number;
    online_now: number;
    companies: number;
    verified_companies: number;
    posts: number;
    listings: number;
    requests: number;
    tenders: number;
    jobs: number;
    events: number;
  };
  attention: {
    open_reports: number;
    open_tickets: number;
    pending_library: number;
    unverified_companies: number;
  };
  series: { date: string; signups: number; posts: number; listings: number; requests: number }[];
}

export interface Bi {
  ar: string;
  en: string;
}

export interface RefItem<K = string | number> {
  id: K;
  name: Bi;
}

/** `GET /api/v1/reference/` — the fixed taxonomies the app uses (dropdown options here). */
export interface ReferenceData {
  market_categories: RefItem<number>[];
  price_groups: RefItem<number>[];
  org_kinds: (RefItem<OrgKind> & { layer: string })[];
  map_layers: RefItem<string>[];
  conditions: RefItem<string>[];
  units: RefItem<string>[];
  tender_packages: RefItem<number>[];
  roles: RefItem<string>[];
  interests: RefItem<string>[];
  report_reasons: RefItem<string>[];
  cities: (RefItem<string> & { location: { lat: number; lng: number } })[];
}
