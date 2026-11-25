import { searchServer } from '@/lib/search';

/** Prerendered Orama indexes for the static search client (Guides / API reference tags). */
export const revalidate = false;

export const { staticGET: GET } = searchServer;
