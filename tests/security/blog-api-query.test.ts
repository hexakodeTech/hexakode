import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BLOG_LIST_ADMIN_MAX_LIMIT,
  BLOG_LIST_DEFAULT_LIMIT,
  BLOG_LIST_DEFAULT_PAGE,
  BLOG_LIST_MAX_PAGE,
  BLOG_LIST_MAX_SEARCH_LENGTH,
  BLOG_LIST_PUBLIC_MAX_LIMIT,
  parseBlogListQuery,
} from '../../src/modules/blog/validation/query.ts';

describe('HK-SEC-BLOG: GET /api/blog Query Parameter Hardening', () => {
  it('clamps limit=100000 to public max (24) for unauthenticated callers and admin max (100) for admins', () => {
    const params = new URLSearchParams({ limit: '100000' });

    const publicParsed = parseBlogListQuery(params, false);
    assert.equal(publicParsed.limit, BLOG_LIST_PUBLIC_MAX_LIMIT);

    const adminParsed = parseBlogListQuery(params, true);
    assert.equal(adminParsed.limit, BLOG_LIST_ADMIN_MAX_LIMIT);
  });

  it('falls back to defaults for non-integer or out-of-range page/limit (limit=abc, page=-5)', () => {
    const params = new URLSearchParams({ limit: 'abc', page: '-5' });
    const parsed = parseBlogListQuery(params, false);

    assert.equal(parsed.limit, BLOG_LIST_DEFAULT_LIMIT);
    assert.equal(parsed.page, BLOG_LIST_DEFAULT_PAGE);

    const floatParams = new URLSearchParams({ limit: '12.5', page: '1e2' });
    const floatParsed = parseBlogListQuery(floatParams, false);
    assert.equal(floatParsed.limit, BLOG_LIST_DEFAULT_LIMIT);
    assert.equal(floatParsed.page, BLOG_LIST_DEFAULT_PAGE);

    const highPage = parseBlogListQuery(new URLSearchParams({ page: '99999' }), false);
    assert.equal(highPage.page, BLOG_LIST_MAX_PAGE);
  });

  it('truncates overlong search strings to 100 characters and ignores unknown sort values', () => {
    const longSearch = 'a'.repeat(250);
    const params = new URLSearchParams({ search: longSearch, sort: 'popular' });
    const parsed = parseBlogListQuery(params, false);

    assert.equal(parsed.search?.length, BLOG_LIST_MAX_SEARCH_LENGTH);
    assert.equal(parsed.search, 'a'.repeat(BLOG_LIST_MAX_SEARCH_LENGTH));
    assert.equal(parsed.sort, 'newest');
  });

  it('passes through valid values unchanged', () => {
    const params = new URLSearchParams({
      search: 'nextjs caching',
      category: 'engineering',
      tag: 'isr',
      sort: 'oldest',
      page: '3',
      limit: '18',
      featured: 'true',
      status: 'DRAFT',
    });
    const parsed = parseBlogListQuery(params, false);

    assert.equal(parsed.search, 'nextjs caching');
    assert.equal(parsed.category, 'engineering');
    assert.equal(parsed.tag, 'isr');
    assert.equal(parsed.sort, 'oldest');
    assert.equal(parsed.page, 3);
    assert.equal(parsed.limit, 18);
    assert.equal(parsed.featured, true);
    assert.equal(parsed.rawStatus, 'DRAFT');
  });
});
