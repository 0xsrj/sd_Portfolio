'use strict';
// First-run seed data. Everything about the owner is PROVISIONAL (see 02_WEBSITE_PROFILE.md):
// facts are marked "Pending confirmation" and personal contact details are placeholders.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { sha256, now } = require('./util');
const { hashPassword } = require('./auth');

function cover(title, sub, seed) {
  const accents = ['#00F0FF', '#6366F1', '#10B981'];
  const acc = accents[seed % accents.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs>
<linearGradient id="bg_${seed}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#07080B"/><stop offset="60%" stop-color="#0D0F16"/><stop offset="100%" stop-color="#141722"/></linearGradient>
<radialGradient id="glow_${seed}" cx="950" cy="315" r="460" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${acc}" stop-opacity="0.25"/><stop offset="60%" stop-color="${acc}" stop-opacity="0.04"/><stop offset="100%" stop-color="${acc}" stop-opacity="0"/></radialGradient>
<pattern id="grid_${seed}" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1"/></pattern>
<style>
.t1{font-family:'Plus Jakarta Sans',-apple-system,sans-serif;font-weight:800;font-size:68px;letter-spacing:-2px;fill:#FFFFFF}
.t2{font-family:'Plus Jakarta Sans',-apple-system,sans-serif;font-weight:500;font-size:24px;fill:#94A3B8}
.mono{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:600;letter-spacing:2px;fill:${acc};text-transform:uppercase}
.line{stroke:${acc};stroke-width:1.5;stroke-dasharray:4 4;opacity:0.6}
</style>
</defs>
<rect width="1200" height="630" fill="url(#bg_${seed})"/>
<rect width="1200" height="630" fill="url(#grid_${seed})"/>
<rect width="1200" height="630" fill="url(#glow_${seed})"/>
<g transform="translate(850, 315)">
  <circle r="190" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1.5"/>
  <circle r="130" fill="none" stroke="${acc}" stroke-width="1" stroke-dasharray="3 6" opacity="0.5"/>
  <circle r="70" fill="none" stroke="${acc}" stroke-width="1.5" opacity="0.8"/>
  <circle r="6" fill="${acc}"/>
  <line x1="-240" y1="0" x2="240" y2="0" class="line"/>
  <line x1="0" y1="-240" x2="0" y2="240" class="line"/>
</g>
<g transform="translate(80, 410)">
  <text x="0" y="-36" class="mono">CASE STUDY · SURAJ DHAL · AI &amp; ACCESSIBILITY</text>
  <text x="0" y="40" class="t1">${title}</text>
  <text x="0" y="90" class="t2">${sub}</text>
</g>
</svg>`;
}

function samplePdf(lines) {
  const content = `BT /F1 20 Tf 60 760 Td (${lines[0]}) Tj /F1 12 Tf ` + lines.slice(1).map((l) => `0 -26 Td (${l}) Tj`).join(' ') + ' ET';
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let out = '%PDF-1.4\n';
  const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}

function seed({ FILES }) {
  const t = now();
  const inMin = (m) => new Date(Date.now() + m * 60000).toISOString();
  const inDays = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

  const files = [];
  function addFile(id, name, mime, buf, extra = {}) {
    const key = crypto.randomBytes(16).toString('hex');
    fs.writeFileSync(path.join(FILES, key), buf);
    files.push({ id, name, mime, size: buf.length, key, hash: sha256(buf), uploadedAt: t, updatedAt: t, tags: [], description: '', collectionId: null, recordId: null, public: false, publicSlug: null, alt: '', ...extra });
  }
  addFile('file_cover_ds', 'drushtisathi-cover.svg', 'image/svg+xml', Buffer.from(cover('DrushtiSathi', 'Odia-first reading assistant', 0)), { collectionId: 'col_projects', recordId: 'rec_p_ds', public: true, publicSlug: 'drushtisathi-cover.svg', alt: 'DrushtiSathi project cover', tags: ['cover'] });
  addFile('file_cover_vl', 'vaanilekh-cover.svg', 'image/svg+xml', Buffer.from(cover('VaaniLekh', 'Writing companion', 1)), { collectionId: 'col_projects', recordId: 'rec_p_vl', public: true, publicSlug: 'vaanilekh-cover.svg', alt: 'VaaniLekh project cover', tags: ['cover'] });
  addFile('file_cover_site', 'website-vault-cover.svg', 'image/svg+xml', Buffer.from(cover('Website + Vault', 'Personal site, CMS and private vault', 2)), { collectionId: 'col_projects', recordId: 'rec_p_site', public: true, publicSlug: 'website-vault-cover.svg', alt: '', tags: ['cover'] });
  addFile('file_marksheet', 'SAMPLE-marksheet-sem1.pdf', 'application/pdf', samplePdf(['SAMPLE MARKSHEET', 'This is placeholder data created by the prototype.', 'It is not a real academic record.', 'Real marksheets stay private in the vault.']), { collectionId: 'col_academic', recordId: 'rec_a_1', tags: ['sample', 'academic'] });
  addFile('file_pitch', 'stpi-pitch-notes.txt', 'text/plain', Buffer.from('STPI pitch working notes (sample)\n\n- Problem: Odia-language documents are hard to access for blind and low-vision readers.\n- DrushtiSathi: reading side. VaaniLekh: writing side.\n- TODO: demo video, cost sheet, team slide.\n'), { collectionId: 'col_projects', recordId: 'rec_p_ds', tags: ['pitch'] });
  addFile('file_private_photo', 'private-id-scan.txt', 'text/plain', Buffer.from('Placeholder for a private identity document. Never published.\n'), { tags: ['identity', 'private'] });

  const F = (id, name, type, extra = {}) => ({ id, name, type, required: false, publishable: false, ...extra });

  const collections = [
    {
      id: 'col_facts', name: 'Approved facts', icon: '✔', description: 'Owner identity facts and their verification status. The Visibility Agent may only use Verified + public facts in public copy.',
      titleField: 'f_fa_fact',
      fields: [
        F('f_fa_fact', 'Fact', 'text', { required: true }),
        F('f_fa_value', 'Value', 'text'),
        F('f_fa_status', 'Status', 'select', { options: ['Verified', 'Pending confirmation', 'Rejected'] }),
        F('f_fa_public', 'Approved for publication', 'boolean'),
        F('f_fa_evidence', 'Evidence source', 'text'),
      ],
    },
    {
      id: 'col_projects', name: 'Projects', icon: '◆', description: 'Portfolio projects. Only fields marked "publishable" ever reach the public site, and only for records that are published.',
      titleField: 'f_p_title', publicRoute: 'projects',
      fields: [
        F('f_p_title', 'Title', 'text', { required: true, publishable: true }),
        F('f_p_summary', 'Public summary', 'longtext', { publishable: true }),
        F('f_p_role', 'My role', 'text', { publishable: true }),
        F('f_p_status', 'Stage', 'select', { options: ['Idea', 'Prototype', 'Pitching', 'Live'], publishable: true }),
        F('f_p_tags', 'Tags', 'multiselect', { options: ['Accessibility', 'AI', 'Odia', 'Web', 'Business'], publishable: true }),
        F('f_p_link', 'Public link', 'url', { publishable: true }),
        F('f_p_cover', 'Cover image', 'file', { publishable: true }),
        F('f_p_notes', 'Internal notes', 'longtext'),
        F('f_p_budget', 'Budget estimate', 'currency'),
        F('f_p_open', 'Open tasks', 'rollup', { rollup: { collection: 'col_tasks', via: 'f_t_project', op: 'count', where: { field: 'f_t_status', neq: 'Done' } } }),
        F('f_p_tasks', 'All tasks', 'rollup', { rollup: { collection: 'col_tasks', via: 'f_t_project', op: 'count' } }),
      ],
    },
    {
      id: 'col_tasks', name: 'Tasks & reminders', icon: '☐', description: 'Tasks with due dates. Setting "Remind at" creates a persisted scheduled job.',
      titleField: 'f_t_title',
      fields: [
        F('f_t_title', 'Task', 'text', { required: true }),
        F('f_t_status', 'Status', 'select', { options: ['To do', 'Doing', 'Done'] }),
        F('f_t_priority', 'Priority', 'select', { options: ['Low', 'Medium', 'High'] }),
        F('f_t_due', 'Due', 'date'),
        F('f_t_project', 'Project', 'relation', { relationTo: 'col_projects' }),
        F('f_t_remind', 'Remind at', 'datetime'),
        F('f_t_flag', 'Flag', 'formula', { formula: 'if(and(not(empty({Due})), {Due} < today(), {Status} != "Done"), "Overdue", if({Priority} == "High", "Focus", ""))' }),
      ],
    },
    {
      id: 'col_academic', name: 'Academic records', icon: '✎', description: 'Private. Marksheets and scores. Sample rows only — replace with your own.',
      titleField: 'f_a_subject',
      fields: [
        F('f_a_subject', 'Subject', 'text', { required: true }),
        F('f_a_sem', 'Semester', 'select', { options: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'] }),
        F('f_a_marks', 'Marks', 'number'),
        F('f_a_max', 'Max marks', 'number'),
        F('f_a_pct', 'Percentage', 'formula', { formula: 'if({Max marks} > 0, round({Marks} / {Max marks} * 100, 1), "")' }),
        F('f_a_file', 'Marksheet', 'file'),
      ],
    },
    {
      id: 'col_contacts', name: 'Contacts', icon: '☺', description: 'Private contacts. Never published.',
      titleField: 'f_c_name',
      fields: [
        F('f_c_name', 'Name', 'text', { required: true }),
        F('f_c_org', 'Organization', 'text'),
        F('f_c_role', 'Relationship', 'select', { options: ['Mentor', 'Collaborator', 'Client', 'Peer'] }),
        F('f_c_email', 'Email', 'email'),
        F('f_c_phone', 'Phone', 'phone'),
        F('f_c_project', 'Related project', 'relation', { relationTo: 'col_projects' }),
        F('f_c_notes', 'Notes', 'longtext'),
      ],
    },
    {
      id: 'col_media', name: 'Music & video', icon: '♪', description: 'Personal media library. Organize and download originals; no streaming or transcoding.',
      titleField: 'f_m_title',
      fields: [
        F('f_m_title', 'Title', 'text', { required: true }),
        F('f_m_creator', 'Artist / creator', 'text'),
        F('f_m_kind', 'Kind', 'select', { options: ['Music', 'Video', 'Podcast', 'Recording'] }),
        F('f_m_len', 'Length (min)', 'number'),
        F('f_m_file', 'File', 'file'),
      ],
    },
  ];

  const R = (id, collectionId, values, extra = {}) => ({ id, collectionId, values, published: false, archived: false, createdAt: t, updatedAt: t, ...extra });
  const records = [
    R('rec_f_name', 'col_facts', { f_fa_fact: 'Display name', f_fa_value: 'Suraj Dhal', f_fa_status: 'Pending confirmation', f_fa_public: true, f_fa_evidence: 'Owner-approved profile' }),
    R('rec_f_loc', 'col_facts', { f_fa_fact: 'Location', f_fa_value: 'Bhubaneswar, Odisha, India', f_fa_status: 'Pending confirmation', f_fa_public: true, f_fa_evidence: 'Owner-approved profile' }),
    R('rec_f_edu', 'col_facts', { f_fa_fact: 'Education', f_fa_value: 'BBA, Utkal University (in progress)', f_fa_status: 'Pending confirmation', f_fa_public: true, f_fa_evidence: 'University records' }),
    R('rec_f_exp', 'col_facts', { f_fa_fact: 'Experience', f_fa_value: 'Freelance web developer (remote), Nov 2025 – Jun 2026', f_fa_status: 'Pending confirmation', f_fa_public: true, f_fa_evidence: 'LinkedIn profile export' }),
    R('rec_f_head', 'col_facts', { f_fa_fact: 'Professional headline', f_fa_value: 'Business student building AI-enabled tools for people and small businesses', f_fa_status: 'Pending confirmation', f_fa_public: true, f_fa_evidence: 'Draft — owner to approve' }),
    R('rec_f_email', 'col_facts', { f_fa_fact: 'Personal email', f_fa_value: 'personal.inbox@example.com', f_fa_status: 'Verified', f_fa_public: false, f_fa_evidence: 'Placeholder value' }),
    R('rec_f_phone', 'col_facts', { f_fa_fact: 'Personal phone', f_fa_value: '+91 90000 12345', f_fa_status: 'Verified', f_fa_public: false, f_fa_evidence: 'Placeholder value' }),

    R('rec_p_ds', 'col_projects', { f_p_title: 'DrushtiSathi', f_p_summary: 'An Odia-first document reading assistant for blind and low-vision readers. It turns printed and digital Odia documents into speech, with simple controls designed around screen readers.', f_p_role: 'Founder · product and pitch', f_p_status: 'Pitching', f_p_tags: ['Accessibility', 'AI', 'Odia'], f_p_link: '', f_p_cover: 'file_cover_ds', f_p_notes: 'STPI pitch deck v3 in the vault. Ask mentor about pilot schools before the demo day.', f_p_budget: 185000 }, { published: true }),
    R('rec_p_vl', 'col_projects', { f_p_title: 'VaaniLekh', f_p_summary: 'The writing side of the same assistive suite: speak in Odia, review the text by ear, and save or share documents without needing to see the screen.', f_p_role: 'Founder · product', f_p_status: 'Prototype', f_p_tags: ['Accessibility', 'AI', 'Odia'], f_p_link: '', f_p_cover: 'file_cover_vl', f_p_notes: 'Speech model shortlist still open. Do not publish the vendor comparison.', f_p_budget: 120000 }, { published: true }),
    R('rec_p_site', 'col_projects', { f_p_title: 'Personal website + private vault', f_p_summary: 'This site. A public portfolio, a private vault for documents and records, and a small CMS that publishes only the fields I approve.', f_p_role: 'Designer and builder', f_p_status: 'Prototype', f_p_tags: ['Web'], f_p_link: 'https://surajdhal.com', f_p_cover: 'file_cover_site', f_p_notes: 'Hosting budget target ₹300–₹500/month. Provider comparison pending.', f_p_budget: 6000 }, { published: true }),
    R('rec_p_idea', 'col_projects', { f_p_title: 'MSME bookkeeping helper (idea)', f_p_summary: 'Unpublished idea — not visible on the public site.', f_p_status: 'Idea', f_p_tags: ['Business', 'AI'], f_p_notes: 'Talk to two shop owners first.' }),

    R('rec_t_1', 'col_tasks', { f_t_title: 'Finalize STPI pitch deck', f_t_status: 'Doing', f_t_priority: 'High', f_t_due: inDays(5), f_t_project: ['rec_p_ds'], f_t_remind: inMin(2) }),
    R('rec_t_2', 'col_tasks', { f_t_title: 'Record DrushtiSathi demo video', f_t_status: 'To do', f_t_priority: 'Medium', f_t_due: inDays(-2), f_t_project: ['rec_p_ds'] }),
    R('rec_t_3', 'col_tasks', { f_t_title: 'Verify public profile facts', f_t_status: 'To do', f_t_priority: 'High', f_t_due: inDays(3), f_t_project: ['rec_p_site'] }),
    R('rec_t_4', 'col_tasks', { f_t_title: 'Connect Google Search Console', f_t_status: 'To do', f_t_priority: 'Medium', f_t_due: inDays(7), f_t_project: ['rec_p_site'] }),
    R('rec_t_5', 'col_tasks', { f_t_title: 'Shortlist speech models for VaaniLekh', f_t_status: 'Done', f_t_priority: 'Low', f_t_due: inDays(-10), f_t_project: ['rec_p_vl'] }),

    R('rec_a_1', 'col_academic', { f_a_subject: 'SAMPLE — Principles of Management', f_a_sem: 'Sem 1', f_a_marks: 71, f_a_max: 100, f_a_file: 'file_marksheet' }),
    R('rec_a_2', 'col_academic', { f_a_subject: 'SAMPLE — Business Communication', f_a_sem: 'Sem 1', f_a_marks: 64, f_a_max: 80 }),
    R('rec_a_3', 'col_academic', { f_a_subject: 'SAMPLE — Financial Accounting', f_a_sem: 'Sem 2', f_a_marks: 58, f_a_max: 100 }),

    R('rec_c_1', 'col_contacts', { f_c_name: 'Sample mentor', f_c_org: 'Example incubator', f_c_role: 'Mentor', f_c_email: 'mentor@example.com', f_c_phone: '+91 90000 00001', f_c_project: ['rec_p_ds'], f_c_notes: 'Met at a startup event. Follow up after the pitch.' }),
    R('rec_c_2', 'col_contacts', { f_c_name: 'Sample collaborator', f_c_org: 'Example studio', f_c_role: 'Collaborator', f_c_email: 'collab@example.com', f_c_project: ['rec_p_vl'] }),

    R('rec_m_1', 'col_media', { f_m_title: 'Pitch rehearsal recording', f_m_creator: 'Me', f_m_kind: 'Recording', f_m_len: 7 }),
  ];
  files.find((f) => f.id === 'file_pitch').recordId = 'rec_p_ds';

  const users = [
    { id: 'usr_owner', email: 'owner@vault.local', name: 'Suraj Dhal', role: 'owner', ...hashPassword('owner-demo'), active: true, createdAt: t },
    { id: 'usr_editor', email: 'editor@vault.local', name: 'Asha (demo editor)', role: 'editor', ...hashPassword('editor-demo'), active: true, createdAt: t },
    { id: 'usr_viewer', email: 'viewer@vault.local', name: 'Ravi (demo viewer)', role: 'viewer', ...hashPassword('viewer-demo'), active: true, createdAt: t },
  ];
  const grants = [
    { id: 'gr_1', userId: 'usr_editor', resourceType: 'collection', resourceId: 'col_projects', level: 'edit', effect: 'allow', createdAt: t, by: 'usr_owner' },
    { id: 'gr_2', userId: 'usr_editor', resourceType: 'record', resourceId: 'rec_p_site', level: 'view', effect: 'deny', createdAt: t, by: 'usr_owner' },
    { id: 'gr_3', userId: 'usr_viewer', resourceType: 'record', resourceId: 'rec_t_1', level: 'view', effect: 'allow', createdAt: t, by: 'usr_owner' },
    { id: 'gr_4', userId: 'usr_viewer', resourceType: 'file', resourceId: 'file_pitch', level: 'view', effect: 'allow', createdAt: t, by: 'usr_owner' },
  ];

  const B = (type, data = {}) => ({ id: 'blk_' + crypto.randomBytes(4).toString('hex'), type, hidden: false, ...data });
  const site = {
    title: 'Suraj Dhal',
    tagline: 'Business, AI and accessible technology — from Bhubaneswar',
    canonicalDomain: 'https://surajdhal.com',
    canonicalVerified: false,
    timezone: 'Asia/Kolkata',
    language: 'en-IN',
    theme: { preset: 'dawn', brand: '#E0892B', font: 'editorial', width: 'regular', spacing: 'comfortable', buttons: 'solid', motion: 'expressive' },
    nav: [
      { label: 'Home', href: '/' }, { label: 'About', href: '/about' }, { label: 'Projects', href: '/projects' },
      { label: 'Notes', href: '/notes' }, { label: 'Contact', href: '/contact' },
    ],
    footer: { text: '© Suraj Dhal · Bhubaneswar, India', links: [{ label: 'Sitemap', href: '/sitemap.xml' }] },
    person: { name: 'Suraj Dhal', jobTitle: 'Business management student', location: 'Bhubaneswar, Odisha, India', sameAs: [] },
    socialImage: 'file_cover_site',
  };

  const P = (id, slug, title, template, blocks, seo, opts = {}) => ({
    id, slug, title, template, draft: { title, slug, seo, blocks }, versions: [], publishedVersionId: null, status: 'draft', createdAt: t, updatedAt: t, ...opts,
  });
  const pages = [
    P('pg_home', '', 'Home', 'standard', [
      B('hero', { eyebrow: 'Bhubaneswar, Odisha', ornament: 'ସୂରଜ', ornamentNote: 'Suraj means sun', heading: 'I build practical, AI-enabled tools for people and small businesses.', text: 'I study business management at Utkal University and spend the rest of my time turning ideas into working prototypes — most recently an Odia-first reading and writing suite for blind and low-vision users.', ctas: [{ label: 'See my projects', href: '/projects' }, { label: 'Get in touch', href: '/contact', style: 'secondary' }] }),
      B('projects', { heading: 'Selected projects', limit: 3 }),
      B('skills', { heading: 'What I work on', groups: [
        { name: 'Business', items: ['Business management', 'MSME operations', 'Pitching and proposals'] },
        { name: 'AI & product', items: ['Prompt engineering', 'Prototyping with LLMs', 'Accessibility-first design'] },
        { name: 'Craft', items: ['Web development', 'Digital marketing', 'Visual design'] },
      ] }),
      B('cta', { heading: 'Working on something similar?', text: 'I am always happy to compare notes on assistive technology, AI tools and small-business software.', button: { label: 'Contact me', href: '/contact' } }),
    ], { title: 'Suraj Dhal — AI-enabled tools for people and small businesses', description: 'Suraj Dhal is a business management student in Bhubaneswar, India, building AI-enabled and accessible tools, including DrushtiSathi and VaaniLekh.', canonical: '', ogImage: 'file_cover_site', noindex: false }),

    P('pg_about', 'about', 'About', 'standard', [
      B('heading', { text: 'About Suraj', level: 1 }),
      B('richtext', { text: 'I am a business management student at **Utkal University** in Bhubaneswar. My interests sit where business, technology and society meet: AI, computer science, philosophy and how tools change everyday work.\n\nRight now I am focused on **assistive technology in Odia** — software that lets blind and low-vision people read and write in their own language.' }),
      B('timeline', { heading: 'Experience', items: [{ title: 'Freelance web developer', org: 'Remote', period: 'Nov 2025 – Jun 2026', text: 'Websites and small web tools for independent clients.' }] }),
      B('timeline', { heading: 'Education', items: [{ title: 'Bachelor of Business Administration (in progress)', org: 'Utkal University, Bhubaneswar', period: 'Ongoing', text: '' }] }),
      B('linklist', { heading: 'Elsewhere', links: [{ label: 'Website', href: 'https://surajdhal.com' }] }),
    ], { title: 'About Suraj Dhal — business student and builder in Bhubaneswar', description: 'Background, education and experience of Suraj Dhal, a business management student at Utkal University working on AI-enabled and assistive technology.', canonical: '', ogImage: '', noindex: false }),

    P('pg_projects', 'projects', 'Projects', 'standard', [
      B('heading', { text: 'Projects', level: 1 }),
      B('richtext', { text: 'Things I have designed, pitched or built. Each one lists my role and its current stage.' }),
      B('projects', { heading: '', limit: 12 }),
    ], { title: 'Projects by Suraj Dhal — Assistive Technology & AI Tools', description: 'Explore assistive technology and AI-enabled software built by Suraj Dhal in Bhubaneswar, including DrushtiSathi and VaaniLekh.', canonical: '', ogImage: 'file_cover_site', noindex: false }),

    P('pg_notes', 'notes', 'Notes', 'standard', [
      B('heading', { text: 'Notes', level: 1 }),
      B('richtext', { text: 'Short write-ups on what I am building and learning.' }),
      B('articles', { heading: '' }),
    ], { title: 'Notes — Suraj Dhal', description: 'Short write-ups by Suraj Dhal on building assistive technology, AI tools and a personal website with a private vault.', canonical: '', ogImage: '', noindex: false }),

    P('pg_contact', 'contact', 'Contact', 'standard', [
      B('heading', { text: 'Contact', level: 1 }),
      B('richtext', { text: 'The best way to reach me is through the links below. I read everything, but I may take a few days to reply.' }),
      B('contact', { heading: 'Reach me', email: '', showForm: false, links: [{ label: 'Website', href: 'https://surajdhal.com' }] }),
    ], { title: 'Contact Suraj Dhal', description: 'How to contact Suraj Dhal about projects, collaboration or assistive technology in Odia.', canonical: '', ogImage: '', noindex: false }),

    P('pg_note_vault', 'notes/building-a-private-vault', 'Why my website has a private vault', 'article', [
      B('heading', { text: 'Why my website has a private vault', level: 1 }),
      B('richtext', { text: 'Most personal websites are a set of public pages. Mine also has a **private vault** behind a login: documents, marksheets, tasks and contacts live there, and the public pages are published from it.\n\nThe rule that makes this safe is simple: *nothing becomes public because it exists in the vault.* A project record can hold internal notes and a budget, but only the fields I mark as publishable — and only after I press publish — reach this site.' }),
      B('image', { file: 'file_cover_site', alt: '', caption: '' }),
      B('richtext', { text: '## What I am still deciding\n\n- Which database and storage providers fit a ₹300–₹500 monthly budget\n- How long to keep old versions of pages\n- How collaborators should be able to help without seeing everything' }),
    ], { title: 'Why My Website Has a Private Vault — Suraj Dhal', description: 'Why personal portfolios need strict privacy boundaries: separating private records, drafts and tasks from public website projections.', canonical: '', ogImage: 'file_cover_site', noindex: false }, { meta: { author: 'Suraj Dhal', date: t.slice(0, 10) } }),

    P('pg_note_draft', 'notes/answer-engines-for-personal-sites', 'Draft: answer engines and personal sites', 'article', [
      B('heading', { text: 'Answer engines and personal sites', level: 1 }),
      B('richtext', { text: 'DRAFT — notes on what AEO and GEO mean for a small personal website. This page has never been published, so visitors and search engines cannot see it.' }),
    ], { title: 'Answer engines and personal sites', description: '', canonical: '', ogImage: '', noindex: false }, { meta: { author: 'Suraj Dhal', date: t.slice(0, 10) } }),
  ];

  // Publish everything except the draft note so the public site has content from the first run.
  const crypto2 = require('crypto');
  for (const p of pages) {
    if (p.id === 'pg_note_draft') continue;
    const v = { id: 'ver_' + crypto2.randomBytes(4).toString('hex'), at: t, by: 'usr_owner', note: 'Initial publish (seed)', snapshot: JSON.parse(JSON.stringify(p.draft)) };
    p.versions.push(v); p.publishedVersionId = v.id; p.status = 'published';
  }

  const jobs = [
    { id: 'job_rem_rec_t_1', type: 'reminder', name: 'Reminder: Finalize STPI pitch deck', runAt: inMin(2), recurrence: null, enabled: true, payload: { recordId: 'rec_t_1', userId: 'usr_owner', channels: ['inapp', 'email'] }, attempts: 0, status: 'scheduled', lastRunAt: null, createdAt: t },
    { id: 'job_weekly_review', type: 'reminder', name: 'Weekly: review visibility report', runAt: inMin(1), recurrence: 'weekly', enabled: true, payload: { userId: 'usr_owner', title: 'Weekly visibility review', body: 'Open Visibility → Audit and review new findings.', channels: ['inapp'] }, attempts: 0, status: 'scheduled', lastRunAt: null, createdAt: t },
    { id: 'job_flaky_email', type: 'reminder', name: 'Demo: email provider fails once, then retries', runAt: inMin(1), recurrence: null, enabled: true, payload: { userId: 'usr_owner', title: 'Retry demo', body: 'This reminder failed once (simulated email outage) and succeeded on retry without sending twice.', channels: ['inapp', 'email'], simulateFailures: 1 }, attempts: 0, status: 'scheduled', lastRunAt: null, createdAt: t },
    { id: 'job_daily_audit', type: 'visibility_audit', name: 'Daily: visibility technical check', runAt: inMin(3), recurrence: 'daily', enabled: true, payload: {}, attempts: 0, status: 'scheduled', lastRunAt: null, createdAt: t },
    { id: 'job_daily_backup', type: 'backup', name: 'Daily: backup database + files', runAt: inMin(4), recurrence: 'daily', enabled: true, payload: {}, attempts: 0, status: 'scheduled', lastRunAt: null, createdAt: t },
  ];

  return {
    meta: { schema: 2, createdAt: t, product: 'Personal Website + Private Vault + CMS — prototype' },
    users, invitations: [], grants, collections, records, files, pages,
    site: { draft: site, published: JSON.parse(JSON.stringify(site)), versions: [{ id: 'sv_seed', at: t, by: 'usr_owner', note: 'Initial publish (seed)', snapshot: JSON.parse(JSON.stringify(site)) }] },
    jobs, jobRuns: [], notifications: [
      { id: 'ntf_welcome', userId: 'usr_owner', title: 'Welcome to your vault', body: 'This is a local prototype. Start with "How it works" in the sidebar.', at: t, read: false },
    ],
    outbox: [], activity: [{ id: 'act_seed', at: t, actor: 'system', action: 'workspace.seeded', target: 'workspace', outcome: 'ok' }],
    seo: { audits: [], tasks: [], changes: [], gsc: null, aiCitations: null },
    backups: [],
  };
}

module.exports = { seed, cover };
