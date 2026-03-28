import { Link } from 'react-router-dom';
import { useEffect, useRef } from 'react';

const features = [
  {
    icon: '🏅',
    title: 'Trust Score',
    desc: 'Get a verified score based on your work history, ratings, and skills. Higher score = more job opportunities.',
    color: 'from-orange-500/20 to-orange-900/10 border-orange-500/30',
  },
  {
    icon: '🛡️',
    title: 'Skill Badges',
    desc: 'Earn badges like "Top Rated", "Fast Worker", and "Mason Expert" that prove your expertise to contractors.',
    color: 'from-blue-500/20 to-blue-900/10 border-blue-500/30',
  },
  {
    icon: '🤖',
    title: 'AI Resume',
    desc: 'Our AI extracts and organizes your skills from job reviews into a professional, shareable resume.',
    color: 'from-green-500/20 to-green-900/10 border-green-500/30',
  },
];

const stats = [
  { label: 'Workers Registered', value: '12,400+' },
  { label: 'Jobs Completed', value: '38,000+' },
  { label: 'Contractors Hiring', value: '2,100+' },
  { label: 'Cities Covered', value: '85+' },
];

export default function Landing() {
  const heroRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (!heroRef.current) return;
      const { clientX, clientY } = e;
      const x = (clientX / window.innerWidth - 0.5) * 20;
      const y = (clientY / window.innerHeight - 0.5) * 20;
      heroRef.current.style.transform = `translate(${x}px, ${y}px)`;
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  return (
    <div className="min-h-screen bg-dark overflow-x-hidden">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(249,115,22,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        {/* Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-trust/10 rounded-full blur-3xl pointer-events-none" />

        <div ref={heroRef} className="relative z-10 text-center px-4 py-20 transition-transform duration-75 ease-out">
          <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/30 rounded-full px-4 py-2 mb-8 animate-fade-in">
            <span className="text-accent text-sm font-heading font-semibold">🚀 India's #1 Construction Labour Platform</span>
          </div>

          <h1 className="font-heading font-bold text-5xl md:text-7xl leading-tight text-text-primary mb-6 animate-slide-up">
            Your Work History
            <br />
            <span className="gradient-text">is Your Resume</span>
          </h1>

          <p className="text-text-muted font-body text-lg md:text-xl max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Build a verified work identity. Earn trust scores, skill badges, and AI-powered resumes that help you find better-paying construction jobs.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/login" id="hero-cta-worker" className="btn-primary text-lg px-8 py-4">
              🔨 I'm a Worker
            </Link>
            <Link to="/login" id="hero-cta-contractor" className="btn-secondary text-lg px-8 py-4">
              🏗️ I'm a Contractor
            </Link>
          </div>

          {/* Score preview */}
          <div className="mt-16 flex justify-center animate-float" style={{ animationDelay: '0.3s' }}>
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-4 border-success flex items-center justify-center bg-card glow-trust">
                <div className="text-center">
                  <div className="font-mono font-bold text-3xl text-success">87</div>
                  <div className="text-text-muted text-xs font-body">Trust Score</div>
                </div>
              </div>
              <div className="absolute -top-2 -right-2 badge-gold text-xs">🏅 Top Rated</div>
              <div className="absolute -bottom-2 -left-2 badge-blue text-xs">⚡ Fast Worker</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-dark-2 border-y border-card-border py-12">
        <div className="page-container grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="font-heading font-bold text-3xl md:text-4xl gradient-text mb-1">{s.value}</div>
              <div className="text-text-muted font-body text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 page-container">
        <div className="text-center mb-16">
          <h2 className="section-title">Everything You Need to <span className="gradient-text">Get Hired</span></h2>
          <p className="section-subtitle mt-4 max-w-xl mx-auto">LabourLink gives construction workers the tools to prove their skills and get better opportunities.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`card-hover bg-gradient-to-br ${f.color} transition-all duration-300 hover:-translate-y-2`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="text-5xl mb-4">{f.icon}</div>
              <h3 className="font-heading font-bold text-xl text-text-primary mb-2">{f.title}</h3>
              <p className="text-text-muted font-body text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-dark-2">
        <div className="page-container">
          <div className="text-center mb-16">
            <h2 className="section-title">How It <span className="gradient-text-trust">Works</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Register & Verify', desc: 'Sign up with your phone number. Verify your identity and add your skills.' },
              { step: '02', title: 'Complete Jobs', desc: 'Apply to jobs, get hired by contractors, and complete work. Get rated after each job.' },
              { step: '03', title: 'Build Your Trust', desc: 'Your trust score grows with every job. More trust = better jobs and higher pay.' },
            ].map((item) => (
              <div key={item.step} className="flex gap-4">
                <div className="font-mono font-bold text-4xl text-accent/30 leading-none flex-shrink-0">{item.step}</div>
                <div>
                  <h3 className="font-heading font-bold text-xl text-text-primary mb-2">{item.title}</h3>
                  <p className="text-text-muted font-body text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 page-container text-center">
        <div className="card max-w-2xl mx-auto bg-gradient-to-br from-accent/20 to-trust/10 border-accent/30">
          <h2 className="font-heading font-bold text-4xl text-text-primary mb-4">
            Ready to Build Your <span className="gradient-text">Work Identity?</span>
          </h2>
          <p className="text-text-muted font-body mb-8">Join 12,000+ workers already earning more with LabourLink.</p>
          <Link to="/login" id="bottom-cta" className="btn-primary text-lg px-10 py-4 inline-flex">
            Get Started — It's Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-card-border py-8">
        <div className="page-container flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-heading font-bold text-xl text-text-primary">
            Labour<span className="text-accent">Link</span>
          </div>
          <p className="text-text-muted text-sm font-body">© 2025 LabourLink. Built for India's workforce.</p>
        </div>
      </footer>
    </div>
  );
}
