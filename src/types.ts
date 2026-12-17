export interface Env {
  DB: D1Database;
  SUB: KVNamespace;
  SITE_URL: string;
  BRAND: string;
  SITE_NAME: string;
  SITE_DESC: string;
  CONTACT_EMAIL: string;
  GA_ID?: string;
  GA_PROPERTY_ID?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  GOOGLE_REFRESH_TOKEN?: string;
  ADMIN_TOKEN?: string;
}

export interface ClashSnapshot {
  day: string;
  fetched_at: string;
  proxy_count: number;
  type_count: number;
  region_count: number;
  group_count: number;
  types: Record<string, number>;
  regions: Record<string, number>;
  groups: string[];
  sources: string[];
}

export interface Guide {
  slug: string;
  title: string;
  description: string;
  h1: string;
  published: string;
  modified: string;
  readingMinutes: number;
  tag: string;
  html: string;
  faq?: { q: string; a: string }[];
}

export interface Tool {
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  summary: string;
  body: string;
  script: string;
}
