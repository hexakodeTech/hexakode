import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:3000';

const ROUTES = [
  { name: 'Homepage', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Services Hub', path: '/services' },
  { name: 'Web Development Service', path: '/services/web-development' },
  { name: 'Mobile App Development Service', path: '/services/mobile-app-development' },
  { name: 'UI/UX Design Service', path: '/services/ui-ux-design' },
  { name: 'Digital Marketing Service', path: '/services/digital-marketing' },
  { name: 'Portfolio Hub', path: '/portfolio' },
  { name: 'Portfolio: Revopz Website', path: '/portfolio/revopz-website' },
  { name: 'Portfolio: Revopz Management', path: '/portfolio/revopz-internal-management-system' },
  { name: 'Blog Hub', path: '/blog' },
  { name: 'Blog Post: Why We Built Hexakode', path: '/blog/why-we-built-hexakode' },
  { name: 'Author Profile: Navaneeth P P', path: '/blog/authors/navaneeth-pp' },
  { name: 'Contact Page', path: '/contact' },
  { name: 'Careers Page', path: '/careers' },
  { name: 'Privacy Policy', path: '/privacy-policy' },
  { name: 'Terms of Service', path: '/terms-of-service' },
  { name: 'Cookie Policy', path: '/cookie-policy' },
  { name: 'Custom 404 Page', path: '/not-found-preview' }
];

function runLighthouse(url, preset = 'mobile') {
  const flags = [
    '--only-categories=accessibility',
    '--output=json',
    '--chrome-flags="--headless=new --no-sandbox --disable-gpu"',
    '--quiet'
  ];
  if (preset === 'desktop') {
    flags.push('--preset=desktop');
  }

  const tmpFile = `/tmp/lh-${Date.now()}-${Math.random().toString(36).slice(2)}.json`;
  const cmd = `export PATH="/home/navaneeth/.nvm/versions/node/v24.14.0/bin:$PATH" && npx lighthouse "${url}" ${flags.join(' ')} > "${tmpFile}" 2>/dev/null`;
  
  try {
    execSync(cmd, { stdio: 'pipe', timeout: 60000 });
    const content = fs.readFileSync(tmpFile, 'utf8');
    fs.unlinkSync(tmpFile);
    const data = JSON.parse(content);
    const a11y = data.categories.accessibility;
    const score = Math.round((a11y.score || 0) * 100);
    
    const failingAudits = (a11y.auditRefs || [])
      .map(ref => data.audits[ref.id])
      .filter(a => a && a.score !== null && a.score < 1)
      .map(a => ({
        id: a.id,
        title: a.title,
        description: a.description,
        score: a.score,
        items: (a.details?.items || []).map(item => ({
          snippet: item.node?.snippet || '',
          selector: item.node?.selector || '',
          explanation: item.node?.explanation || ''
        }))
      }));

    return { score, failingAudits };
  } catch (err) {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    console.error(`Failed to audit ${url} (${preset}):`, err.message);
    return { score: 0, failingAudits: [{ id: 'audit-failed', title: err.message, items: [] }] };
  }
}

async function main() {
  const mode = process.argv[2] || 'baseline';
  console.log(`Starting Accessibility Audit (${mode})... Total routes: ${ROUTES.length}`);
  
  const results = [];
  
  for (const r of ROUTES) {
    const fullUrl = `${BASE_URL}${r.path}`;
    console.log(`\nAuditing [${r.name}] at ${r.path}...`);
    
    process.stdout.write('  Mobile: ');
    const mobile = runLighthouse(fullUrl, 'mobile');
    console.log(`${mobile.score}/100 (${mobile.failingAudits.length} failing audits)`);
    
    process.stdout.write('  Desktop: ');
    const desktop = runLighthouse(fullUrl, 'desktop');
    console.log(`${desktop.score}/100 (${desktop.failingAudits.length} failing audits)`);
    
    results.push({
      name: r.name,
      path: r.path,
      url: fullUrl,
      mobile,
      desktop
    });
  }

  const outJsonPath = path.resolve(process.cwd(), `reports/${mode}-data.json`);
  fs.writeFileSync(outJsonPath, JSON.stringify(results, null, 2));
  console.log(`\nSaved raw data to ${outJsonPath}`);

  // Generate markdown report
  let md = `# Accessibility Audit Report: ${mode.toUpperCase()}\n\n`;
  md += `**Date:** ${new Date().toISOString()}\n`;
  md += `**Environment:** Production Build (Next.js start on port 3000)\n`;
  md += `**Target Threshold:** 95/100 on Mobile and Desktop\n\n`;
  
  md += `## Score Summary\n\n`;
  md += `| Route Name | Path | Mobile Score | Desktop Score | Meets Target (>=95) |\n`;
  md += `| :--- | :--- | :---: | :---: | :---: |\n`;
  
  let allPass = true;
  for (const res of results) {
    const pass = res.mobile.score >= 95 && res.desktop.score >= 95;
    if (!pass) allPass = false;
    const status = pass ? '✅ Pass' : '❌ Needs Remediation';
    md += `| ${res.name} | \`${res.path}\` | **${res.mobile.score}** | **${res.desktop.score}** | ${status} |\n`;
  }
  
  md += `\n**Overall Target Met:** ${allPass ? 'YES' : 'NO'}\n\n`;
  
  md += `## Audit Findings and Recurring Issues\n\n`;
  
  // Aggregate recurring issues across all routes
  const issueMap = new Map();
  for (const res of results) {
    const combinedAudits = [...res.mobile.failingAudits, ...res.desktop.failingAudits];
    for (const audit of combinedAudits) {
      if (!issueMap.has(audit.id)) {
        issueMap.set(audit.id, {
          title: audit.title,
          occurrences: 0,
          routes: new Set(),
          items: []
        });
      }
      const entry = issueMap.get(audit.id);
      entry.occurrences++;
      entry.routes.add(res.path);
      for (const item of audit.items) {
        if (!entry.items.some(existing => existing.selector === item.selector)) {
          entry.items.push(item);
        }
      }
    }
  }

  for (const [id, issue] of issueMap.entries()) {
    md += `### ${issue.title} (\`${id}\`)\n\n`;
    md += `- **Occurrences:** ${issue.occurrences} (affecting routes: ${Array.from(issue.routes).map(r => `\`${r}\``).join(', ')})\n`;
    md += `- **Sample Offending Elements:**\n`;
    issue.items.slice(0, 10).forEach(item => {
      md += `  - \`${item.selector}\`\n`;
      if (item.snippet) md += `    - Snippet: \`${item.snippet.replace(/`/g, "'")}\`\n`;
      if (item.explanation) md += `    - Reason: ${item.explanation.replace(/\n/g, ' ')}\n`;
    });
    md += `\n`;
  }

  md += `## Detailed Findings per Route\n\n`;
  for (const res of results) {
    md += `### ${res.name} (\`${res.path}\`)\n\n`;
    md += `- **Mobile Score:** ${res.mobile.score}/100\n`;
    md += `- **Desktop Score:** ${res.desktop.score}/100\n`;
    
    const uniqueFails = new Map();
    [...res.mobile.failingAudits, ...res.desktop.failingAudits].forEach(f => {
      if (!uniqueFails.has(f.id)) uniqueFails.set(f.id, f);
    });

    if (uniqueFails.size === 0) {
      md += `- **Issues:** None identified by Lighthouse.\n\n`;
    } else {
      md += `- **Failing Audits:**\n`;
      for (const f of uniqueFails.values()) {
        md += `  - **${f.title}** (\`${f.id}\`)\n`;
        f.items.slice(0, 5).forEach(item => {
          md += `    - Selector: \`${item.selector}\`\n`;
          if (item.explanation) md += `      - Explanation: ${item.explanation}\n`;
        });
      }
      md += `\n`;
    }
  }

  const outMdPath = path.resolve(process.cwd(), `reports/accessibility-${mode}.md`);
  fs.writeFileSync(outMdPath, md);
  console.log(`Saved markdown report to ${outMdPath}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
