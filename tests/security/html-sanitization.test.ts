import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import DOMPurify from 'isomorphic-dompurify';
import { injectHeadingIds } from '../../src/modules/blog/utils/helpers.ts';

describe('HK-SEC-005: HTML Sanitization & XSS Resistance Tests', () => {
  const sanitizeBlogHtml = (rawHtml: string) => {
    const withIds = injectHeadingIds(rawHtml || '');
    return DOMPurify.sanitize(withIds, {
      ADD_ATTR: ['target', 'rel', 'id', 'class'],
    });
  };

  describe('Script Tag Elimination', () => {
    it('should strip inline <script> tags and their contents', () => {
      const payload = '<p>Normal text</p><script>alert("XSS")</script><p>More text</p>';
      const sanitized = sanitizeBlogHtml(payload);
      assert.equal(sanitized.includes('<script>'), false);
      assert.equal(sanitized.includes('alert('), false);
      assert.equal(sanitized, '<p>Normal text</p><p>More text</p>');
    });

    it('should strip external script tags (<script src="...">)', () => {
      const payload = '<script src="https://evil.com/xss.js"></script><p>Article content</p>';
      const sanitized = sanitizeBlogHtml(payload);
      assert.equal(sanitized.includes('<script'), false);
      assert.equal(sanitized.includes('evil.com'), false);
      assert.equal(sanitized, '<p>Article content</p>');
    });

    it('should strip nested or obfuscated script tags', () => {
      const payload = '<div><script><script>alert(1)</script></script>Safe content</div>';
      const sanitized = sanitizeBlogHtml(payload);
      assert.equal(sanitized.includes('<script'), false);
      assert.equal(sanitized.includes('alert('), false);
      assert.equal(sanitized.includes('Safe content'), true);
    });
  });

  describe('Inline Event Handler Removal', () => {
    it('should strip onerror attributes on images', () => {
      const payload = '<img src="invalid.jpg" onerror="alert(document.cookie)" alt="Test Image">';
      const sanitized = sanitizeBlogHtml(payload);
      assert.equal(sanitized.includes('onerror'), false);
      assert.equal(sanitized.includes('alert('), false);
      assert.equal(sanitized.includes('src="invalid.jpg"'), true);
      assert.equal(sanitized.includes('alt="Test Image"'), true);
    });

    it('should strip onload, onmouseover, and autofocus event handlers', () => {
      const payload = `
        <div onmouseover="alert('hover')">Hover me</div>
        <input autofocus onfocus="alert('focus')">
        <svg onload="alert('svg')"><circle r="10"/></svg>
      `;
      const sanitized = sanitizeBlogHtml(payload);
      assert.equal(sanitized.includes('onmouseover'), false);
      assert.equal(sanitized.includes('onfocus'), false);
      assert.equal(sanitized.includes('onload'), false);
      assert.equal(sanitized.includes('alert('), false);
    });
  });

  describe('Dangerous URL Scheme Blocking (javascript: and data:)', () => {
    it('should neutralize javascript: URIs in anchor tags', () => {
      const payload = '<a href="javascript:alert(\'pwned\')">Click here</a>';
      const sanitized = sanitizeBlogHtml(payload);
      assert.equal(sanitized.includes('javascript:'), false);
      assert.equal(sanitized.includes('alert('), false);
      assert.equal(sanitized, '<a>Click here</a>');
    });

    it('should neutralize mixed-case and entity-obfuscated javascript: URLs', () => {
      const payloads = [
        '<a href="JAVASCRIPT:alert(1)">Click 1</a>',
        '<a href="  javascript:alert(2)">Click 2</a>',
        '<a href="&#106;&#97;&#118;&#97;&#115;&#99;&#114;&#105;&#112;&#116;:alert(4)">Click 4</a>',
      ];

      for (const p of payloads) {
        const sanitized = sanitizeBlogHtml(p);
        assert.equal(sanitized.includes('javascript:'), false, `Expected javascript: to be stripped in ${p}`);
        assert.equal(sanitized.includes('alert('), false, `Expected alert to be stripped in ${p}`);
      }
    });

    it('should strip iframe elements entirely', () => {
      const payload = '<iframe src="https://attacker.com/phishing"></iframe><p>Blog body</p>';
      const sanitized = sanitizeBlogHtml(payload);
      assert.equal(sanitized.includes('<iframe'), false);
      assert.equal(sanitized.includes('attacker.com'), false);
      assert.equal(sanitized, '<p>Blog body</p>');
    });
  });

  describe('SVG Payload Sanitization', () => {
    it('should sanitize dangerous SVG elements and attributes while allowing safe SVG markup', () => {
      const maliciousSvg = '<svg><animate onbegin=alert(1) attributeName=x dur=1s></svg>';
      const sanitized = sanitizeBlogHtml(maliciousSvg);
      assert.equal(sanitized.includes('onbegin'), false);
      assert.equal(sanitized.includes('alert('), false);
    });

    it('should strip dangerous <set> attribute injection in SVG', () => {
      const maliciousSvg = '<svg><set attributeName="onmouseover" to="alert(1)"/><circle r="5"/></svg>';
      const sanitized = sanitizeBlogHtml(maliciousSvg);
      assert.equal(sanitized.includes('alert('), false);
    });
  });

  describe('Malformed Markup Recovery', () => {
    it('should safely handle unclosed tags and broken markup without executing XSS', () => {
      const malformed = '<img src=x onerror=alert(1)';
      const sanitized = sanitizeBlogHtml(malformed);
      assert.equal(sanitized.includes('onerror'), false);
      assert.equal(sanitized.includes('alert('), false);
    });

    it('should handle empty or null string inputs gracefully', () => {
      assert.equal(sanitizeBlogHtml(''), '');
      assert.equal(sanitizeBlogHtml(null as unknown as string), '');
      assert.equal(sanitizeBlogHtml(undefined as unknown as string), '');
    });
  });

  describe('Legitimate Blog Formatting & Heading IDs Preservation', () => {
    it('should preserve headings and inject deterministic anchor IDs with scroll margins', () => {
      const rawArticle = '<h2>Introduction to Web Engineering</h2><p>Article introduction.</p>';
      const sanitized = sanitizeBlogHtml(rawArticle);
      assert.equal(sanitized.includes('id="introduction-to-web-engineering"'), true);
      assert.equal(sanitized.includes('class="scroll-mt-28"'), true);
      assert.equal(sanitized.includes('<p>Article introduction.</p>'), true);
    });

    it('should preserve deterministic heading IDs, classes, and target="_blank" links', () => {
      const rawArticle = `
        <h3 class="text-xl font-bold">Custom Heading</h3>
        <p>Visit our website at <a href="https://hexakode.in" target="_blank" rel="noopener noreferrer" class="text-primary">HexaKode</a>.</p>
        <blockquote>Engineering software that powers real business growth.</blockquote>
      `;
      const sanitized = sanitizeBlogHtml(rawArticle);
      assert.equal(sanitized.includes('id="custom-heading"'), true);
      assert.equal(sanitized.includes('class="text-xl font-bold scroll-mt-28"'), true);
      assert.equal(sanitized.includes('href="https://hexakode.in"'), true);
      assert.equal(sanitized.includes('target="_blank"'), true);
      assert.equal(sanitized.includes('rel="noopener noreferrer"'), true);
      assert.equal(sanitized.includes('<blockquote>'), true);
    });
  });
});
