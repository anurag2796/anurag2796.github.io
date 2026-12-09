import { Link } from 'react-router';
import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { Seo, PERSON_SCHEMA } from '../components/Seo';
import { FedLearnBenchmark } from '../components/FedLearnBenchmark';
import { experiences } from '../content/experience';
import { projects } from '../content/projects';

export function HomePage() {
  return (
    <div className="portfolio-home">
      <Seo title="Anurag Lnu — AI Systems Engineer" description="Distributed training, on-device ML, and the engineering that makes research run. Explore FedLearn, a measured kernel fix, and local research discovery." jsonLd={PERSON_SCHEMA} />
      
      {/* SECTION A: Hero */}
      <section className="home-intro">
        <div className="intro-location"><span className="availability-dot" aria-hidden="true" />Rochester, NY · Open to engineering & research roles</div>
        <h1>I build ML systems<br className="hidden sm:block" /> that run on real devices.</h1>
        <div className="intro-bottom">
          <p>I’m Anurag, an AI systems engineer and researcher at RIT. I connect distributed training to real hardware—and investigate what breaks along the way.</p>
          <div className="intro-actions">
            <button type="button" className="action-primary" onClick={() => { document.getElementById('experience-section')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }}>Explore my work</button>
            <a className="text-link" href="/resume.pdf" target="_blank" rel="noopener noreferrer">Read résumé <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      {/* SECTION B: Detailed Experience Section */}
      <section id="experience-section" style={{ scrollMarginTop: '80px' }} className="py-16">
         <div className="mb-8">
           <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>Industry & Research Experience</h2>
           <p className="mt-2 text-sm" style={{ color: 'var(--muted-custom)' }}>Five years building production software, now researching federated learning.</p>
         </div>
         <div className="flex flex-col gap-8">
            <div>
               <div className="flex items-center gap-2 mb-2">
                 <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-teal)' }} />
                 <h3 className="font-display font-semibold" style={{ color: 'var(--text)' }}>RIT <small style={{ color: 'var(--muted-custom)' }}>— Research Assistant — Prof. Haibo Yang</small></h3>
                 <span className="font-mono text-xs ml-auto" style={{ color: 'var(--muted-custom)' }}>Aug 2024 – Present</span>
               </div>
               <p className="text-sm pl-4" style={{ color: 'var(--text)' }}>
                 Primary architect of the FedLearn Platform — a seven-surface federated-learning research platform. Designing and implementing custom FL algorithms, privacy mechanisms, Byzantine-robust aggregation, cross-platform orchestration, and reproducible benchmark infrastructure across heterogeneous hardware.
               </p>
            </div>
            
            {experiences.map((exp, i) => (
              <div key={i}>
                <div className="flex items-center gap-2 mb-2">
                 <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--border-custom)' }} />
                 <h3 className="font-display font-semibold" style={{ color: 'var(--text)' }}>{exp.company} <small style={{ color: 'var(--muted-custom)' }}>— {exp.role}</small></h3>
                 <span className="font-mono text-xs ml-auto" style={{ color: 'var(--muted-custom)' }}>{exp.period}</span>
               </div>
               <div className="pl-4 text-sm" style={{ color: 'var(--text)' }}>
                 {exp.clients ? (
                   exp.clients.map((client, j) => (
                     <div key={j} className="mb-3 last:mb-0">
                       <strong style={{ color: 'var(--text)' }}>{client.name} — {client.project}</strong>
                       <ul className="list-disc pl-5 mt-1 space-y-1">
                         {client.bullets.map((b, k) => <li key={k} style={{ color: 'var(--muted-custom)' }}>{b}</li>)}
                       </ul>
                     </div>
                   ))
                 ) : (
                   <ul className="list-disc pl-5 space-y-1">
                     {exp.bullets?.map((b, k) => <li key={k} style={{ color: 'var(--muted-custom)' }}>{b}</li>)}
                   </ul>
                 )}
               </div>
              </div>
            ))}
         </div>
         <div className="mt-8">
            <Link className="text-link flex items-center gap-1" to="/experience" style={{ color: 'var(--text)' }}>View full experience <ArrowUpRight size={17} aria-hidden="true" /></Link>
         </div>
      </section>

      {/* SECTION C: Featured Project — FedLearn */}
      <section className="flagship-section" aria-labelledby="flagship-title">
        <div className="flagship-copy">
          <p className="section-context">Selected work / Federated learning</p>
          <h2 id="flagship-title">FedLearn.<br />From server<br />to device.</h2>
          <p className="flagship-lead">FedLearn connects a custom PyTorch runtime to web, desktop, container, and native mobile clients.</p>
          <p>I designed and primarily implemented the platform: training strategies, orchestration, model transfer, access control, and benchmark infrastructure.</p>
          <p className="ownership-note">Research at RIT with Prof. Haibo Yang. Early-stage contributions by Chinmay Lokare.</p>
          <Link className="action-primary" to="/work/fedlearn-platform">Inside FedLearn <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <a className="flagship-source text-link" href="https://github.com/Learning-Optimization-Group/FedLearn-Platform" target="_blank" rel="noopener noreferrer">Browse the code</a>
        </div>
        <FedLearnBenchmark />
      </section>

      {/* SECTION D: All Projects Grid */}
      <section className="py-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>Projects</h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--muted-custom)' }}>Systems, experiments, and contributions.</p>
          </div>
          <Link className="text-link flex items-center gap-1" to="/work" style={{ color: 'var(--text)' }}>All projects <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {projects.map(project => (
            <Link 
              key={project.slug} 
              to={`/work/${project.slug}`}
              className="project-grid-card relative"
              style={{ background: 'var(--bg)', border: '1px solid var(--border-custom)', borderRadius: '0.5rem', padding: '1.25rem', minHeight: '220px', display: 'flex', flexDirection: 'column' }}
            >
              <div className="absolute top-4 right-4 px-2 py-0.5 text-xs rounded border" style={{ borderColor: 'var(--border-custom)', color: 'var(--muted-custom)' }}>{project.scope[0]}</div>
              <h3 className="font-display font-semibold mt-6 mb-2 pr-12" style={{ color: 'var(--text)' }}>{project.title}</h3>
              <p className="text-sm line-clamp-3 hover:line-clamp-none flex-1" style={{ color: 'var(--muted-custom)' }}>{project.oneLine}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-mono" style={{ color: 'var(--muted-custom)' }}>
                {project.technologies.slice(0, 4).map(t => <span key={t}>{t}</span>)}
              </div>
              <div className="mt-3 font-mono text-xs pt-3 border-t" style={{ borderColor: 'var(--border-custom)', color: 'var(--muted-custom)' }}>{project.dates}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION E: Research Themes Summary */}
      <section className="py-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>Research Focus</h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--muted-custom)' }}>Connecting machine-learning theory to working distributed infrastructure.</p>
          </div>
          <Link className="text-link flex items-center gap-1" to="/research" style={{ color: 'var(--text)' }}>Explore research <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            {
              emoji: '🔗',
              title: 'Federated Optimization',
              description: 'Implementing federated-learning strategies and testing their behavior. Recorded FedAvg checks cover weighted aggregation and selected training trajectories against Flower.',
              projectLink: '/work/fedlearn-platform'
            },
            {
              emoji: '🔒',
              title: 'Privacy',
              description: 'Implementing central differential privacy with a from-scratch Rényi DP accountant, Byzantine-robust aggregators, and Secure Aggregation protocols.',
              projectLink: '/work/fedlearn-platform'
            },
            {
              emoji: '📱',
              title: 'On-Device',
              description: 'Running native training on Apple Silicon, NVIDIA/x86, Jetson ARM64, and physical Android handsets via ExecuTorch. Diagnosing runtime kernel bugs that cause silent convergence failures.',
              projectLink: '/work/executorch-maxpool-fix'
            },
            {
              emoji: '📊',
              title: 'Reproducibility',
              description: 'Building seeded, provenance-rich benchmark infrastructure. Transparently documenting failures, corrections, and mismatches.',
              projectLink: '/work/heatwaves-reproduction'
            }
          ].map((theme, i) => (
            <Link key={i} to={theme.projectLink} className="block rounded-lg p-5 hover:bg-[var(--bg)] transition-colors" style={{ background: 'var(--surface)', border: '1px solid var(--border-custom)' }}>
              <div className="text-2xl mb-3">{theme.emoji}</div>
              <h3 className="font-display font-semibold mb-2" style={{ color: 'var(--text)' }}>{theme.title}</h3>
              <p className="text-sm" style={{ color: 'var(--muted-custom)' }}>{theme.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION F: Contact CTA */}
      <section className="home-contact"><div><h2>Have a hard systems problem?</h2><p>Open to AI/ML engineering, distributed systems, and research engineering.</p></div><a className="action-primary" href="mailto:anuragpandey2796@gmail.com">Let’s talk <ArrowUpRight size={17} aria-hidden="true" /></a><div className="contact-socials"><a href="https://github.com/anurag2796" aria-label="GitHub" target="_blank" rel="noopener noreferrer"><Github size={21} /></a><a href="https://www.linkedin.com/in/anurag2796/" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer"><Linkedin size={21} /></a></div></section>
    </div>
  );
}
