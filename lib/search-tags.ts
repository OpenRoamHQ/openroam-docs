export type SearchTag = 'guides' | 'api-reference';

export const searchTags: { value: SearchTag; label: string }[] = [
  { value: 'guides', label: 'Guides' },
  { value: 'api-reference', label: 'API reference' },
];

/** Tag a page the same way the Guides / API reference layout tabs split the tree. */
export function pageSearchTag(page: { type?: string; slugs: string[] }): SearchTag {
  if (page.type === 'openapi' || page.slugs[0] === 'api-reference') return 'api-reference';
  return 'guides';
}
