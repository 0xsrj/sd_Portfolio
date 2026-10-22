import GlassFolderShowcase from '../components/projects/glass-folder-showcase';
import { LinkedInIcon, GitHubIcon, InstagramIcon } from '../components/ui/logo';
import MotionFooter from '../components/ui/motion-footer';
import PhotoBooth from '../components/ui/photo-booth';
import CinemaHeroShowcase from '../components/hero/cinema-hero-showcase';
import SkillsLogoShowcase from '../components/skills/skills-logo-showcase';
import ScrollDepthReveal from '../components/ui/scroll-depth-reveal';
import MagneticButton from '../components/ui/magnetic-button';

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-canvas text-text-primary selection:bg-orange-action selection:text-white">
      {/* 1. Edge-to-Edge 3D Hero Mockup Stage (Touching top: 0, spanning 100vw far-left to far-right, with integrated small header menu icon) */}
      <CinemaHeroShowcase />

      {/* The tools lift into view and sharpen as they approach. */}
      <ScrollDepthReveal className="z-20">
        <SkillsLogoShowcase />
      </ScrollDepthReveal>

      <main id="content" className="relative z-10 mx-auto max-w-5xl px-4 pt-10">

        {/* 3. A LITTLE ABOUT WHAT I DO (Narrative & Philosophy Section) */}
        <ScrollDepthReveal className="mt-16">
        <section id="about" className="scroll-mt-24">
          <div className="glass-panel rounded-3xl p-8 sm:p-12 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-orange-action/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-orange-action font-mono">
                01 / Introduction & Background
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-text-primary">
                A little about what I do
              </h2>
              <p className="text-sm font-medium text-orange-action/90">
                Business, technology, and the work of turning ideas into reality.
              </p>
            </div>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-text-secondary">
              <p>
                I&apos;m Suraj Dhal, with an interest in business, technology, digital growth, and solving practical problems. I like understanding how things work, finding ways to improve them, and taking an idea from the planning stage to something people can actually use.
              </p>
              <p>
                The thing is, I&apos;ve never wanted to limit myself to just one area. Business research has taught me to look beyond a list of names and numbers. Digital marketing has shown me how much goes into building an online presence. Working on websites has introduced me to a different side of problem-solving, where an idea needs structure, planning, and execution before it becomes something real.
              </p>
              <p>
                I&apos;ve had the opportunity to work on projects involving research, marketing recommendations, SEO strategy, and building academic profile websites. Each project has given me a different perspective on how to approach a problem and work towards a practical outcome.
              </p>
              <p>
                I&apos;m still figuring out where all these interests will take me, and that&apos;s something I enjoy about the process. I want to learn how businesses operate, understand the role technology can play in their growth, and develop the ability to contribute across different stages of a project—from understanding the requirement to delivering the work.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-border-subtle/80 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-text-muted italic max-w-xl">
                &ldquo;I don&apos;t have everything figured out, and I don&apos;t think I need to pretend otherwise. I&apos;m building my skills through practical work, learning from the projects I take on, and becoming more deliberate about the kind of problems I want to solve.&rdquo;
              </p>
              <span className="text-xs font-mono text-orange-action font-semibold">— Suraj Dhal</span>
            </div>
          </div>
        </section>
        </ScrollDepthReveal>

        {/* 4. WHAT I'M INTERESTED IN (4 Strategic Pillars) */}
        <ScrollDepthReveal className="mt-24">
        <section id="interests" className="scroll-mt-24">
          <div className="mb-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-action font-mono">
              03 / Focus Areas
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              What I&apos;m interested in
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              The four domains where I focus my reading, analytical thinking, and practical building.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Interest Card 1 */}
            <div className="glass-panel group rounded-2xl p-6 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:border-orange-action/50 transition-all duration-300 ease-out">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-orange-action">01</span>
                <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-[10px] font-mono text-text-muted uppercase">Strategy</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-text-primary">Business and MSMEs</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                I&apos;m interested in how businesses find customers, manage their operations, identify opportunities, and make better decisions. I want to understand the challenges growing businesses face and how practical, well-thought-out solutions can help them move forward.
              </p>
            </div>

            {/* Interest Card 2 */}
            <div className="glass-panel group rounded-2xl p-6 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:border-orange-action/50 transition-all duration-300 ease-out">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-orange-action">02</span>
                <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-[10px] font-mono text-text-muted uppercase">Organic Reach</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-text-primary">Digital growth and marketing</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                My experience with SEO and content planning has given me an understanding of the work involved in building an online presence. I&apos;m interested in how research, useful content, and a clear strategy come together to support business goals.
              </p>
            </div>

            {/* Interest Card 3 */}
            <div className="glass-panel group rounded-2xl p-6 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:border-orange-action/50 transition-all duration-300 ease-out">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-orange-action">03</span>
                <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-[10px] font-mono text-text-muted uppercase">Engineering</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-text-primary">Technology and website development</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                Building websites has given me an opportunity to work through a different kind of problem: taking information, understanding its purpose, planning how it should be presented, and turning that plan into a working website. I&apos;m interested in learning more about development, automation, and tools that make building useful digital products accessible.
              </p>
            </div>

            {/* Interest Card 4 */}
            <div className="glass-panel group rounded-2xl p-6 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:border-orange-action/50 transition-all duration-300 ease-out">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-orange-action">04</span>
                <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-[10px] font-mono text-text-muted uppercase">Impact</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-text-primary">Education and EdTech</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                My interest in business and technology has also made education an area I want to explore further. I&apos;m curious about how better systems, accessible information, and thoughtfully designed digital solutions can support educational institutions and the people they serve.
              </p>
            </div>
          </div>
        </section>
        </ScrollDepthReveal>

        {/* 5. SELECTED WORK (Turning Business Problems into Practical Solutions) */}
        <ScrollDepthReveal className="mt-24">
        <section id="projects" className="scroll-mt-24">
          <div className="mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-action font-mono">
              03 / Case Studies & Deliverables
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              Selected Work
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Turning business problems into structured, practical solutions. A selection of projects reflecting how I approach, structure, and deliver work.
            </p>
          </div>

          {/* Interactive 3D Glass Folders Showcase */}
          <GlassFolderShowcase />

          {/* Detailed Project Walkthroughs (The 5 Authentically Delivered Projects) */}
          <div className="mt-12 space-y-6">

            {/* Project 2: scaleOXpert */}
            <article className="glass-panel rounded-3xl p-7 sm:p-9 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 transition-all duration-300 ease-out hover:border-orange-action/40">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border-subtle/80 pb-4">
                <div>
                  <span className="text-xs font-mono font-semibold text-orange-action">02 · STRATEGY</span>
                  <h3 className="text-lg sm:text-xl font-bold text-text-primary mt-0.5">
                    SEO & Content Improvement Strategy
                  </h3>
                  <p className="text-xs text-text-muted font-medium">scaleOXpert · SEO Strategy · Content Planning · Optimization</p>
                </div>
                <span className="rounded-full bg-orange-action/10 px-3 py-1 text-xs font-mono font-semibold text-orange-action shrink-0 self-start sm:self-center">
                  5-Stage Framework
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary mb-1">The Problem</h4>
                  <p className="text-xs leading-relaxed text-text-secondary">
                    The website faced several SEO and content challenges, including concerns around site structure, keyword targeting, title tags, meta descriptions, and generic AI-generated content that was not meeting the required standard for search visibility.
                  </p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary mt-4 mb-1">The 5-Stage Problem-Solving Framework</h4>
                  <div className="grid grid-cols-1 gap-1.5 mt-2 text-xs font-mono">
                    <div className="rounded-lg bg-surface px-2.5 py-1 border border-border-subtle text-text-secondary"><strong className="text-orange-action">1. Detect:</strong> Identify technical, editorial, and optimization issues.</div>
                    <div className="rounded-lg bg-surface px-2.5 py-1 border border-border-subtle text-text-secondary"><strong className="text-orange-action">2. Diagnose:</strong> Investigate root causes behind the performance gaps.</div>
                    <div className="rounded-lg bg-surface px-2.5 py-1 border border-border-subtle text-text-secondary"><strong className="text-orange-action">3. Prescribe:</strong> Recommend changes targeting underlying mechanisms.</div>
                    <div className="rounded-lg bg-surface px-2.5 py-1 border border-border-subtle text-text-secondary"><strong className="text-orange-action">4. Validate:</strong> Review technical soundness and editorial usefulness.</div>
                    <div className="rounded-lg bg-surface px-2.5 py-1 border border-border-subtle text-text-secondary"><strong className="text-orange-action">5. Measure:</strong> Define how search and business outcomes are tracked.</div>
                  </div>
                </div>

                <div className="bg-surface-sunken/60 rounded-2xl p-5 border border-border-subtle flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary mb-1">My Contribution & Tools</h4>
                    <p className="text-xs leading-relaxed text-text-secondary">
                      I independently managed the documented setup and strategy work, consolidating recommendations, priorities, suggestions, and the working plan into a structured Excel dashboard for the client.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {['Google Keyword Planner', 'Rank Math', 'Google PageSpeed Insights', 'Moz Link Explorer', 'Google Business Profile'].map((t) => (
                        <span key={t} className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-mono text-text-secondary border border-border-subtle">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border-subtle/80 text-[11px] text-text-muted">
                    <span className="font-semibold text-text-primary">What this demonstrates:</span> SEO analysis, content strategy, structured problem-solving, and documented client frameworks.
                  </div>
                </div>
              </div>
            </article>

            {/* Project 4 & 5: Academic Websites (Dr Sunil Kumar Dhal & Dr Sharanika Dhal) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Project 4 */}
              <article className="glass-panel rounded-3xl p-7 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 transition-all duration-300 ease-out hover:border-orange-action/40 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-border-subtle/80 pb-3">
                    <span className="text-xs font-mono font-semibold text-orange-action">02 · ACADEMIC PORTFOLIO</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-text-primary mt-3">
                    Dr Sunil Kumar Dhal
                  </h3>
                  <p className="text-xs text-text-muted">Academic Profile Website · Requirements Planning</p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary mt-4 mb-1">The Problem</h4>
                  <p className="text-xs leading-relaxed text-text-secondary">
                    Academic information needs to be organized in a clear, accessible format. The objective was to transform academic data into a comprehensive website guiding visitors to publications and providing a centralized reference for academic and CV purposes.
                  </p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary mt-3 mb-1">Tools & Structured Docs</h4>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {['Antigravity', 'Claude Code', 'Codex', 'prd.md', 'trd.md', 'design.md', 'architecture.md'].map((t) => (
                      <span key={t} className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-mono text-text-secondary border border-border-subtle">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-border-subtle/80 text-[11px] text-text-muted">
                  <span className="font-semibold text-text-primary">Contribution:</span> Designed and built independently using structured documentation.
                </div>
              </article>

              {/* Project 5 */}
              <article className="glass-panel rounded-3xl p-7 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 transition-all duration-300 ease-out hover:border-orange-action/40 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-border-subtle/80 pb-3">
                    <span className="text-xs font-mono font-semibold text-orange-action">03 · ACADEMIC PORTFOLIO</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-text-primary mt-3">
                    Dr Sharanika Dhal
                  </h3>
                  <p className="text-xs text-text-muted">Academic Profile Website · Domain Setup · Site Security</p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary mt-4 mb-1">The Problem</h4>
                  <p className="text-xs leading-relaxed text-text-secondary">
                    Academic information needed to be brought together in a comprehensive website that made information easier to navigate and provided a centralized reference for academic and CV-related purposes.
                  </p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary mt-3 mb-1">Tools & Infrastructure</h4>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {['Antigravity', 'Claude Code', 'Codex', 'Domain Setup', 'SSL/Security', 'Markdown Specs'].map((t) => (
                      <span key={t} className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-mono text-text-secondary border border-border-subtle">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-border-subtle/80 text-[11px] text-text-muted">
                  <span className="font-semibold text-text-primary">Contribution:</span> Independently designed and built, including domain setup and site security.
                </div>
              </article>
            </div>
          </div>
        </section>
        </ScrollDepthReveal>

        {/* 7. HOW I APPROACH MY WORK (Methodology Section) */}
        <ScrollDepthReveal className="mt-24">
        <section id="approach" className="scroll-mt-24">
          <div className="mb-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-action font-mono">
              04 / Methodology & Values
            </span>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-text-primary sm:text-3xl">
              How I approach my work
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Understanding the problem before jumping into a solution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel rounded-2xl p-6 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:border-orange-action/40 transition-all duration-300 ease-out">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-orange-action">
                <span>01</span>
                <span>/ DIAGNOSE FIRST</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-text-primary">Understand the Problem</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                I prefer understanding the problem before jumping into a solution. A task may look straightforward at first, but the details often determine whether the final work is actually useful.
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-6 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:border-orange-action/40 transition-all duration-300 ease-out">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-orange-action">
                <span>02</span>
                <span>/ STRUCTURE STEPS</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-text-primary">Break Requirements Down</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                I like breaking complicated requirements into smaller steps, keeping the work organized, and documenting decisions so that the process is easier to follow. I&apos;m also comfortable exploring unfamiliar tools and learning what I need to complete a task.
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-6 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:border-orange-action/40 transition-all duration-300 ease-out">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-orange-action">
                <span>03</span>
                <span>/ PRACTICAL OUTCOME</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-text-primary">Purposeful Execution</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                For me, getting something done is important, but understanding why it needs to be done and whether the result serves its purpose matters just as much. I aim to connect requirements with a clear process and a practical deliverable.
              </p>
            </div>
          </div>
        </section>
        </ScrollDepthReveal>

        {/* 8. WHAT'S NEXT & LET'S CONNECT (Forward Vision & Contact) */}
        <ScrollDepthReveal className="mt-24">
        <section id="contact" className="scroll-mt-24">
          <div className="glass-panel rounded-3xl p-8 sm:p-12 shadow-titanium-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] border border-orange-action/30 relative overflow-hidden">
            <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-orange-action/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-3xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-orange-action font-mono">
                05 / Collaboration & Forward Vision
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-text-primary mt-2">
                What&apos;s next?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                I&apos;m continuing to explore the space between business and technology, building on what I&apos;ve learned through research, marketing, and website development. I want to take on projects that challenge me to think more carefully, work with different people, and understand how ideas can become useful solutions. I&apos;m particularly interested in opportunities where business understanding, practical execution, and technology come together.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                There is still a lot I want to learn, and I&apos;d like my work to reflect that progress over time. This website is where I bring those experiences together—not as a finished story, but as a record of what I&apos;m working on, what I&apos;m learning, and what I hope to build next.
              </p>

              <div className="mt-8 pt-6 border-t border-border-subtle/80">
                <h3 className="text-lg font-bold text-text-primary">Let&apos;s connect</h3>
                <p className="mt-1 text-xs text-text-muted max-w-xl">
                  If you&apos;re working on an interesting project, exploring a business idea, or simply enjoy conversations about business and technology, I&apos;d be happy to connect. I&apos;m always open to learning from others, exchanging ideas, and finding opportunities to work on something worthwhile.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <MagneticButton strength={0.2}>
                    <a
                      href="https://linkedin.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative overflow-hidden inline-flex items-center gap-2 rounded-full bg-[#0A66C2] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2] ring-offset-2 ring-offset-canvas transition-all"
                    >
                      <LinkedInIcon size={14} className="text-white transition-transform duration-300 group-hover:scale-110" />
                      <span className="relative inline-flex flex-col overflow-hidden h-[1.3em]">
                        <span className="transition-transform duration-300 ease-out group-hover:-translate-y-full">LinkedIn Profile</span>
                        <span className="absolute inset-0 transition-transform duration-300 ease-out translate-y-full group-hover:translate-y-0 text-white font-bold">
                          LinkedIn Profile
                        </span>
                      </span>
                    </a>
                  </MagneticButton>

                  <MagneticButton strength={0.2}>
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative overflow-hidden inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-5 py-2.5 text-xs font-semibold text-text-primary hover:border-text-primary/60 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-action ring-offset-2 ring-offset-canvas transition-all shadow-sm"
                    >
                      <GitHubIcon size={14} className="text-text-primary transition-transform duration-300 group-hover:scale-110" />
                      <span className="relative inline-flex flex-col overflow-hidden h-[1.3em]">
                        <span className="transition-transform duration-300 ease-out group-hover:-translate-y-full">GitHub</span>
                        <span className="absolute inset-0 transition-transform duration-300 ease-out translate-y-full group-hover:translate-y-0 text-text-primary font-bold">
                          GitHub
                        </span>
                      </span>
                    </a>
                  </MagneticButton>

                  <MagneticButton strength={0.2}>
                    <a
                      href="https://instagram.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative overflow-hidden inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-5 py-2.5 text-xs font-semibold text-text-primary hover:border-[#E4405F]/60 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E4405F] ring-offset-2 ring-offset-canvas transition-all shadow-sm"
                    >
                      <InstagramIcon size={14} className="text-[#E4405F] transition-transform duration-300 group-hover:scale-110" />
                      <span className="relative inline-flex flex-col overflow-hidden h-[1.3em]">
                        <span className="transition-transform duration-300 ease-out group-hover:-translate-y-full">Instagram</span>
                        <span className="absolute inset-0 transition-transform duration-300 ease-out translate-y-full group-hover:translate-y-0 text-text-primary font-bold">
                          Instagram
                        </span>
                      </span>
                    </a>
                  </MagneticButton>
                </div>
              </div>
            </div>
          </div>
        </section>
        </ScrollDepthReveal>

        {/* 9. Creator Photo Booth (Authentic Verified Photography) */}
        <ScrollDepthReveal className="mt-28">
          <PhotoBooth />
        </ScrollDepthReveal>
      </main>

      {/* 10. Motion Reveal Footer */}
      <ScrollDepthReveal>
        <MotionFooter />
      </ScrollDepthReveal>
    </div>
  );
}
