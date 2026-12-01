import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateDeletePayload,
  ALLOWED_STORAGE_BUCKETS,
} from '../../src/lib/storage/validation.ts';


describe('HK-SEC-002: Storage Deletion Security & Validation Tests', () => {
  describe('Storage Bucket Allowlist', () => {
    it('should strictly allow only blog-assets and portfolio-assets buckets', () => {
      assert.deepEqual(Array.from(ALLOWED_STORAGE_BUCKETS), ['blog-assets', 'portfolio-assets']);
    });

    it('should reject requests targeting arbitrary or sensitive storage buckets', () => {
      const maliciousBuckets = [
        'private-invoices',
        'resumes',
        'customer-data',
        'backups',
        'users',
        'system',
        'avatars',
        '..',
        '',
      ];

      for (const bucket of maliciousBuckets) {
        const result = validateDeletePayload({
          bucket,
          path: 'blog/general/valid-image.png',
        });
        assert.equal(result.valid, false, `Expected bucket "${bucket}" to be rejected`);
        assert.match(
          result.error || '',
          /Disallowed storage bucket|Bucket parameter is required/
        );
      }
    });

    it('should accept valid requests for allowed buckets', () => {
      for (const bucket of ALLOWED_STORAGE_BUCKETS) {
        const result = validateDeletePayload({
          bucket,
          path: 'blog/general/valid-image.png',
        });
        assert.equal(result.valid, true, `Expected bucket "${bucket}" to be valid`);
        assert.equal(result.bucket, bucket);
      }
    });
  });

  describe('Object Path Traversal & Injection Prevention', () => {
    it('should reject directory traversal sequences (..)', () => {
      const traversalPaths = [
        '../etc/passwd',
        'blog/../../secrets.env',
        'blog/general/../../../database.sql',
        '..%2F..%2Fbucket',
        'blog/..',
      ];

      for (const path of traversalPaths) {
        const result = validateDeletePayload({
          bucket: 'blog-assets',
          path,
        });
        assert.equal(result.valid, false, `Expected path "${path}" to be rejected for traversal`);
      }
    });

    it('should reject backslashes and null bytes', () => {
      const injectionPaths = [
        'blog\\general\\image.png',
        'blog/general/image\0.png',
        '\\windows\\path\\image.png',
      ];

      for (const path of injectionPaths) {
        const result = validateDeletePayload({
          bucket: 'blog-assets',
          path,
        });
        assert.equal(result.valid, false, `Expected path "${path}" to be rejected`);
      }
    });

    it('should reject paths with leading slashes or double slashes', () => {
      const malformedPaths = [
        '/blog/general/image.png',
        'blog//general/image.png',
        '//blog/general/image.png',
      ];

      for (const path of malformedPaths) {
        const result = validateDeletePayload({
          bucket: 'blog-assets',
          path,
        });
        assert.equal(result.valid, false, `Expected malformed path "${path}" to be rejected`);
      }
    });

    it('should reject paths outside permitted bucket scopes', () => {
      const outOfScopePathsForBlog = [
        'portfolio/projects/cover.png',
        'invoices/2026/inv-001.pdf',
        'general/image.png',
        'uploads/photo.jpg',
      ];

      for (const path of outOfScopePathsForBlog) {
        const result = validateDeletePayload({
          bucket: 'blog-assets',
          path,
        });
        assert.equal(result.valid, false, `Expected path "${path}" to be rejected in blog-assets`);
      }

      const outOfScopePathsForPortfolio = [
        'invoices/2026/inv-001.pdf',
        'general/image.png',
        'uploads/photo.jpg',
        'users/avatar.png',
      ];

      for (const path of outOfScopePathsForPortfolio) {
        const result = validateDeletePayload({
          bucket: 'portfolio-assets',
          path,
        });
        assert.equal(result.valid, false, `Expected path "${path}" to be rejected in portfolio-assets`);
      }
    });

    it('should reject non-image and executable file extensions', () => {
      const maliciousExtensions = [
        'blog/general/payload.php',
        'blog/general/script.js',
        'blog/general/shell.sh',
        'blog/general/config.json',
        'blog/general/binary.exe',
        'portfolio/project/cover/payload.php',
        'portfolio/project/gallery/shell.sh',
      ];

      for (const path of maliciousExtensions) {
        const bucket = path.startsWith('portfolio/') ? 'portfolio-assets' : 'blog-assets';
        const result = validateDeletePayload({
          bucket,
          path,
        });
        assert.equal(result.valid, false, `Expected file "${path}" to be rejected for invalid extension`);
      }
    });

    it('should accept properly formatted paths with allowed image extensions', () => {
      const validBlogPaths = [
        'blog/covers/hero-banner-2026.jpg',
        'blog/editor/diagram-1.png',
        'blog/general/photo_sample.webp',
        'blog/general/animation.gif',
        'blog/general/vector-graphic.svg',
      ];

      for (const path of validBlogPaths) {
        const result = validateDeletePayload({
          bucket: 'blog-assets',
          path,
        });
        assert.equal(result.valid, true, `Expected blog path "${path}" to be accepted`);
        assert.equal(result.path, path);
      }

      const validPortfolioPaths = [
        'portfolio/revopz-website/cover/hero-image.png',
        'portfolio/revopz-internal-management-system/gallery/screenshot-1.webp',
        'portfolio/mobile-app/cover/mockup.jpg',
        'portfolio/branding/logo.svg',
        'blog/fallback/uploaded-image.png', // allowed fallback to portfolio-assets
      ];

      for (const path of validPortfolioPaths) {
        const result = validateDeletePayload({
          bucket: 'portfolio-assets',
          path,
        });
        assert.equal(result.valid, true, `Expected portfolio path "${path}" to be accepted`);
        assert.equal(result.path, path);
        assert.equal(result.bucket, 'portfolio-assets');
      }
    });
  });

  describe('Payload Malformation & Type Safety', () => {
    it('should reject non-object or null payloads', () => {
      assert.equal(validateDeletePayload(null).valid, false);
      assert.equal(validateDeletePayload(undefined).valid, false);
      assert.equal(validateDeletePayload('string').valid, false);
      assert.equal(validateDeletePayload(12345).valid, false);
      assert.equal(validateDeletePayload([]).valid, false);
    });

    it('should reject missing or non-string parameters', () => {
      assert.equal(validateDeletePayload({ bucket: 'blog-assets' }).valid, false);
      assert.equal(validateDeletePayload({ path: 'blog/general/image.png' }).valid, false);
      assert.equal(validateDeletePayload({ bucket: 123, path: 'blog/general/image.png' }).valid, false);
      assert.equal(validateDeletePayload({ bucket: 'blog-assets', path: 123 }).valid, false);
      assert.equal(validateDeletePayload({ bucket: '  ', path: 'blog/general/image.png' }).valid, false);
      assert.equal(validateDeletePayload({ bucket: 'blog-assets', path: '   ' }).valid, false);
    });
  });
});
