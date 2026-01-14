// Type definitions for RSS Aggregator

export interface Env {
  DB: D1Database;
  CACHE: KVNamespace;
  FEED_QUEUE: Queue<FeedFetchMessage>;
  FEEDS_BUCKET: R2Bucket;
  ITEMS_PER_FEED: string;
  RETENTION_DAYS: string;
  BASE_URL: string;  // Base URL for feed self-links
  ADMIN_TOKEN?: string;  // Secret for API auth
}

export interface Feed {
  id: number;
  name: string;
  url: string;
  domain: string | null;
  rank: number | null;
  etag: string | null;
  last_modified: string | null;
  last_fetched: string | null;
  fetch_count: number;
  error_count: number;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface Entry {
  id: string;
  feed_id: number;
  title: string;
  link: string;
  permalink: string | null;  // Blog's own URL (for linkblogs)
  published: string | null;
  updated: string | null;
  summary: string | null;
  content: string | null;
  author: string | null;
  tags: string | null; // JSON array
  created_at: string;
}

export interface EntryWithFeed extends Entry {
  feed_name: string;
  feed_rank: number;
}

export interface FeedFetchMessage {
  feedId: number;
  feedUrl: string;
  feedName: string;
  etag?: string;
  lastModified?: string;
}

export interface ParsedFeedItem {
  id: string;
  title: string;
  link: string;
  permalink?: string;  // Blog's own URL (for linkblogs like Daring Fireball)
  published?: string;
  updated?: string;
  summary?: string;
  content?: string;
  author?: string;
  tags?: string[];
}

export interface ParsedFeed {
  title: string;
  items: ParsedFeedItem[];
}

/**
 * Check if a feed item is sponsored content.
 * Matches explicit sponsor labels (e.g., "[SPONSORED]", "(SPONSOR)", "SPONSORED:")
 * in title, summary, content, or tags - case insensitive.
 */
export function isSponsored(item: ParsedFeedItem | Entry | EntryWithFeed): boolean {
  const labeledBracketPattern = /[\[(]\s*sponsor(?:ed)?\s*[\])]/i;
  const labeledPrefixPattern = /^\s*sponsor(?:ed)?\s*:\s*/i;
  const tagPattern = /^(sponsor|sponsored)$/i;

  const isSponsoredText = (text: string): boolean => {
    return labeledBracketPattern.test(text) || labeledPrefixPattern.test(text);
  };

  const fieldsToCheck = [
    item.title,
    item.summary,
    item.content,
  ];

  // Check text fields
  for (const field of fieldsToCheck) {
    if (field && isSponsoredText(field)) {
      return true;
    }
  }

  // Check tags (handle both array and JSON string formats)
  if (item.tags) {
    const tagsArray = Array.isArray(item.tags)
      ? item.tags
      : (() => { try { return JSON.parse(item.tags as string); } catch { return []; } })();

    for (const tag of tagsArray) {
      if (typeof tag === 'string' && (tagPattern.test(tag) || isSponsoredText(tag))) {
        return true;
      }
    }
  }

  return false;
}
