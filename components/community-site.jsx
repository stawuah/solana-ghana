'use client'

import { TEAMS } from '@/lib/teams'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const nav = [
  ['home', 'Home'], ['learn', 'Learn'], ['build', 'Build'], ['ambassadors', 'Ambassadors'], ['security', 'Teams'], ['events', 'Events'], ['community', 'Community'],
]

const REPO = 'https://github.com/stawuah/solana-ghana'

// Join opens the hosted portal. Override the address at build time to use another
// one, such as a local portal.
const BUILDER_CLOUD = (process.env.NEXT_PUBLIC_BUILDER_CLOUD_URL || 'https://solana-ghana-builder-cloud.onrender.com').replace(/\/+$/, '')

function joinUrl(track) {
  return `${BUILDER_CLOUD}/signup${track ? `?track=${track}` : ''}`
}

const pageTheme = { home: 'cream', learn: 'yellow', courses: 'course', build: 'night', ambassadors: 'clay', security: 'forest', events: 'coral', community: 'violet' }

function path(id) { return id === 'home' ? '/' : `/${id}` }

function Arrow() { return <span aria-hidden="true">↗</span> }

function Eyebrow({ children, tone = '' }) { return <p className={`eyebrow ${tone}`}><i />{children}</p> }

function AdinkraSymbol({ kind = 'gye-nyame', label = 'Adinkra symbol' }) {
  const assets = { 'gye-nyame': '/gye-nyame-medium.png', 'akoma-ntoaso': '/akoma-ntoaso-medium.png', akofena: '/akofena-medium.png' }
  return <span className={`adinkra adinkra-${kind}`} role="img" aria-label={label}><img src={assets[kind] || assets['gye-nyame']} alt="" /></span>
}

function OrbitMark({ small = false }) {
  return <div className={`orbit-mark ${small ? 'small' : ''}`} aria-hidden="true">
    <span className="orbit-ring one" /><span className="orbit-ring two" /><span className="orbit-core" />
  </div>
}

function Header({ page, open, setOpen }) {
  return <header className={`site-header ${pageTheme[page]}`}>
    <Link href="/" className="brand" aria-label="Solana Ghana home">
      <img src="/solana_ghana.jpeg" alt="Solana Ghana Community" />
      <span>Solana<br />Ghana</span>
    </Link>
    <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
      {nav.map(([id, label]) => <Link key={id} href={path(id)} className={id === page ? 'active' : ''} onClick={() => setOpen(false)}>{label}</Link>)}
      <a className="nav-join" href={joinUrl()} onClick={() => setOpen(false)}>Join us <Arrow /></a>
    </nav>
    <a className="header-join" href={joinUrl()}>Join us <Arrow /></a>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu"><span /><span /></button>
  </header>
}

function Footer() {
  return <footer className="footer">
    <div><Eyebrow tone="light">Independent initiative</Eyebrow><h2>Build Ghana’s<br /><em>on-ramp.</em></h2><div className="footer-adinkra" aria-label="Adinkra symbols"><AdinkraSymbol kind="gye-nyame" label="Gye Nyame" /><AdinkraSymbol kind="akoma-ntoaso" label="Akoma Ntoaso" /><AdinkraSymbol kind="akofena" label="Akofena" /></div></div>
    <div className="footer-links"><div><b>Explore</b><Link href="/learn">Learn</Link><Link href="/courses">Courses</Link><Link href="/build">Build</Link><Link href="/security">Teams</Link></div><div><b>Connect</b><a href="https://t.me/solanaghanacommunity" target="_blank" rel="noreferrer">Telegram</a><a href="https://chat.whatsapp.com/JTaWqtd3YK78ZMHhChc9Z5?mode=gi_t" target="_blank" rel="noreferrer">WhatsApp</a><a href={REPO} target="_blank" rel="noreferrer">GitHub</a></div></div>
    <div className="footer-base">© 2026 Solana Ghana Community <span>Not an official Superteam or Solana Foundation chapter.</span></div>
  </footer>
}

// Posts the form as JSON and tracks pending/error state. The form element is
// captured before the await because React clears currentTarget once the
// handler returns.
function useFormPost(endpoint) {
  const [state, setState] = useState('idle')
  const [error, setError] = useState(null)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form).entries())
    setState('sending')
    setError(null)
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.ok) {
        setState('idle')
        const details = Object.values(data.errors || {}).filter((text) => text !== 'Required')
        setError(details[0] || data.message || 'Something went wrong. Please try again.')
        return
      }
      form.reset()
      setState('sent')
    } catch {
      setState('idle')
      setError('Network error. Please check your connection and try again.')
    }
  }

  return { state, error, submit }
}

// Hidden from people, irresistible to bots. A populated value is dropped server-side.
function Honeypot() {
  return <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
    style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
}

function Signup({ tone = 'dark' }) {
  const { state, error, submit } = useFormPost('/api/signup')
  const sent = state === 'sent'
  return <form className={`signup ${tone}`} onSubmit={submit}>
    <label htmlFor={`email-${tone}`}>Get the first invite</label>
    <Honeypot />
    <div><input id={`email-${tone}`} name="email" required type="email" placeholder="you@example.com" aria-label="Email address" disabled={sent} /><Button variant={tone === 'dark' ? 'lime' : 'ink'} type="submit" disabled={state === 'sending' || sent}>{sent ? 'You’re in' : state === 'sending' ? 'Sending…' : 'Keep me posted'} <Arrow /></Button></div>
    <small role={error ? 'alert' : undefined}>{error || (sent ? 'Thank you — we’ll be in touch when the founding cohort opens.' : 'Founding cohort updates only. No noise.')}</small>
  </form>
}

function Home() {
  return <main className="home-page">
    <section className="home-hero"><div className="hero-grid" /><AdinkraSymbol kind="gye-nyame" label="Gye Nyame symbol" />
      <div className="hero-copy reveal-up"><Eyebrow>Solana Ghana Community</Eyebrow><h1>Akw<span className="hero-word-yellow">a</span><span className="hero-word-tail">aba</span><span className="hero-word-period">.</span></h1><p className="hero-lede">The gateway for Ghanaian builders to learn, build, and reach the Solana ecosystem.</p><div className="hero-actions"><Button asChild><a href={joinUrl()}>Join and start building <Arrow /></a></Button><Link className="text-link" href="/learn">See how it works <Arrow /></Link></div></div>
      <div className="hero-note">Twi for <b>welcome</b> <span>⌁</span> From Ghana, into the network.</div>
      <div className="flag-line"><i /><i /><i /></div>
    </section>
    <section className="numbers wrap" aria-label="Community at a glance"><div><strong className="metric-value">5</strong><span className="metric-label">builder teams</span></div><div><strong className="metric-value">98</strong><span className="metric-label">hands-on exercises</span></div><div><strong className="metric-value">4</strong><span className="metric-label">open-source courses</span></div><div><strong className="metric-value">Free</strong><span className="metric-label">to join and learn</span></div></section>
    <section className="infrastructure wrap"><div className="section-intro"><Eyebrow>Our point of view</Eyebrow><h2>Not an event.<br /><em>Infrastructure.</em></h2><p>We are building the local systems that turn curiosity into contribution—not a one-off meetup calendar.</p></div><div className="infrastructure-grid"><article><b>01</b><h3>Talent pipeline</h3><p>Campus introductions, practical workshops, contribution tasks, build sprints and pathways into work.</p></article><article><b>02</b><h3>Safe by default</h3><p>Security review culture, wallet safety and transparent developer assurance from day one.</p></article><article><b>03</b><h3>Local problems</h3><p>Build prompts rooted in merchant workflows, remittances and Ghanaian payment realities.</p></article><article><b>04</b><h3>Public receipts</h3><p>Open curriculum, Speed Test data and visible builder outcomes to earn every next step.</p></article></div></section>
    <section className="chainpay wrap"><div className="chainpay-image"><img src="/solana_ghana_project.jpeg" alt="ChainPay x402" /><span>First project shipped</span></div><div className="chainpay-copy"><Eyebrow tone="lime">Featured build</Eyebrow><h2>Proof lives<br />in the work.</h2><p>ChainPay is a live Devnet payment project from the founding ecosystem—a concrete starting point for the builders we want to grow.</p><Button variant="lime" asChild><a href="https://www.chainpayai.app/" target="_blank" rel="noreferrer">Open ChainPay <Arrow /></a></Button><small>Live on Devnet · explore the interface</small></div></section>
    <section className="event-teaser wrap"><div className="section-intro"><Eyebrow>Coming in 2027</Eyebrow><h2>Come with<br />your questions.</h2></div><div className="event-list">{[['01','Campus Tour','Solana development, introduced on your campus.'],['02','Akwaaba Meetup (Virtual)','Meet the people. Find your team.'],['03','Six-Week Solana Core Cohort','Learn together and finish with a capstone project.']].map(([n,t,d]) => <article key={n}><b>{n}</b><div><h3>{t}</h3><p>{d}</p></div><Link href="/events" aria-label={`Read about ${t}`}><Arrow /></Link></article>)}</div></section>
    <section className="home-join" id="join"><OrbitMark /><div><Eyebrow tone="light">The beginning is small</Eyebrow><h2>Make your first<br /><em>useful move.</em></h2></div><Signup /></section>
  </main>
}

function Learn() {
  const modules = [['01','Rust foundations','Get comfortable with the language underneath durable Solana programs.'],['02','Solana essentials','Learn accounts, transactions, PDAs and the network model through practice.'],['03','Anchor workshop','Move from concepts into programs, tests and a real build workflow.'],['04','Capstone','Ship a localnet vault or escrow project worth showing in a portfolio.']]
  return <main className="learn-page"><section className="learn-hero wrap"><AdinkraSymbol kind="akofena" label="Akofena symbol" /><div><Eyebrow>Learning that ends in making</Eyebrow><h1>Start where<br />the work gets <em>real.</em></h1><p>A structured, self-paced Rust-to-Solana path for the first Ghanaian cohort—made for beginners with ambition, not spectators.</p><Button asChild><Link href="/courses">Explore the course <Arrow /></Link></Button></div><div className="book-stack" aria-hidden="true"><div className="book b1">RUST</div><div className="book b2">SOLANA</div><div className="book b3">SHIP IT</div><OrbitMark /></div></section>
    <section className="course-wrap"><div className="wrap"><Eyebrow>Solana Core Course</Eyebrow><div className="course-header"><h2>Four moves.<br /><em>One capability.</em></h2><p>Our curriculum is already open-source and designed to turn learning into an artifact: a working capstone and a visible contribution trail.</p></div><div className="module-grid">{modules.map(([n,t,d]) => <article key={n}><b>{n}</b><div className="module-icon">✦</div><h3>{t}</h3><p>{d}</p></article>)}</div></div></section>
    <section className="ambassador wrap"><div className="ambassador-tag">Campus<br />to<br />community</div><div><Eyebrow>Ambassador programme</Eyebrow><h2>A lead in every room that matters.</h2><p>We begin with Wisconsin University College, equipping a named student lead with curriculum, presentation material, a dedicated community role and a direct line to the core team.</p><div className="pill-list"><span>Run monthly meetups</span><span>Recruit builders</span><span>Surface local projects</span><span>Represent campus at demo day</span></div></div></section>
    <section className="partners wrap"><Eyebrow>First campus cells</Eyebrow><div><h2>Built to outlast<br />a single event.</h2><div className="partner-list"><article><b>01</b><h3>Wisconsin University College</h3><span className="status live">Active outreach</span></article><article><b>02</b><h3>Next partner</h3><span className="status">To be confirmed</span></article><article><b>03</b><h3>Next partner</h3><span className="status">To be confirmed</span></article></div></div></section><section className="learn-cta"><h2>Don’t just<br />collect links.</h2><a href={joinUrl()}>Choose your track <Arrow /></a></section></main>
}

function Build() {
  const projects = [['ChainPay','Live on Devnet','Transparent payment flows, receipts and builder-facing infrastructure.','live'],['Akwaaba Faucet','In development','A shared first contribution surface: onboarding, verification and wallet support.','build'],['Africa Speed Test','Planning','Open measurement data on Solana performance from Ghanaian connections.','plan'],['Payments Sandbox','Research concept','A controlled prototype environment for merchant workflow research.','concept']]
  const learning = ['Beginner', 'Rust', 'Anchor', 'Frontend', 'Solana programs', 'DeFi', 'AI × Solana', 'Agentic payments']
  const opportunities = ['Grants', 'Hackathons', 'Bounties', 'Jobs', 'Fellowships', 'Ambassador programs']
  const bountyGroups = [['Active bounties', 'No active bounties published yet.'], ['Community bounties', 'Community bounty board is being prepared.'], ['Past bounties', 'No completed bounties yet.']]
  return <main className="build-page"><section className="build-hero wrap"><AdinkraSymbol kind="akoma-ntoaso" label="Akoma Ntoaso symbol" /><div><Eyebrow tone="lime">Builder cloud</Eyebrow><h1>Make a dent<br />in the <em>real.</em></h1><p>We start with useful systems, Ghanaian questions and artifacts that have somewhere to go after demo day.</p><Button variant="lime" asChild><a href={joinUrl()}>Open Builder Cloud <Arrow /></a></Button></div><div className="dimension" aria-hidden="true"><div className="cube"><i /><i /><i /><i /><i /><i /></div><div className="dimension-copy">BUILD<br /><span>LOCALLY</span></div></div><nav className="build-subnav" aria-label="Build page sections"><a href="#projects">Projects</a><a href="#learning-hub">Learning hub</a><a href="#opportunities-hub">Opportunities</a><a href="#bounties">Bounties</a></nav></section>
    <section className="project-shelf wrap" id="projects"><div className="shelf-title"><Eyebrow tone="lime">Work in view</Eyebrow><h2>Current<br />signals.</h2></div><div className="project-grid">{projects.map(([t,s,d,k], index) => <article className={`project ${k}`} key={t}><div className="project-number">0{index + 1}</div>{k === 'live' && <img src="/solana_ghana_project.jpeg" alt="ChainPay x402" />}<span className="project-status">{s}</span><h3>{t}</h3><p>{d}</p>{k === 'live' ? <a href="https://www.chainpayai.app/" target="_blank" rel="noreferrer">View project <Arrow /></a> : <Link href="/community">Contribute <Arrow /></Link>}</article>)}</div></section>
    <section className="build-hubs wrap"><div className="build-hub" id="learning-hub"><Eyebrow tone="lime">Learning hub</Eyebrow><h2>Learn by<br /><em>building.</em></h2><p>Resources organised around the skills that let a new builder become useful quickly.</p><div className="build-hub-list">{learning.map((item, index) => <Link href="/learn" key={item}><b>{String(index + 1).padStart(2, '0')}</b><span>{item}</span><Arrow /></Link>)}</div></div><div className="build-hub opportunities" id="opportunities-hub"><Eyebrow tone="lime">Opportunities hub</Eyebrow><h2>Turn skill into<br /><em>a next step.</em></h2><p>Verified calls and pathways will appear here as they are confirmed—without inflated claims or stale listings.</p><div className="build-hub-list">{opportunities.map((item, index) => <Link href={item === 'Bounties' ? '#bounties' : item === 'Ambassador programs' ? '/ambassadors' : '/community'} key={item}><b>{String(index + 1).padStart(2, '0')}</b><span>{item}</span><Arrow /></Link>)}</div></div></section>
    <section className="build-bounties" id="bounties"><div className="wrap"><div className="build-bounties-intro"><div><Eyebrow tone="lime">Bounty board</Eyebrow><h2>Earn by making<br /><em>useful things.</em></h2></div><p>A single, honest place for Ghanaian builders to find ecosystem work, contribute visibly, and earn when verified opportunities are available.</p></div><div className="build-bounty-grid">{bountyGroups.map(([title, empty]) => <article key={title}><Eyebrow tone="lime">{title}</Eyebrow><h3>{title}</h3><p>{title === 'Active bounties' ? 'Open opportunities will appear here when verified. We will not invent rewards, deadlines, or ecosystem partnerships.' : 'Tasks created for useful, reviewable public work with clear terms and visible receipts.'}</p><strong>{empty}</strong><small>Published bounties will show reward, deadline, difficulty, skills and a clear apply or submit action.</small></article>)}</div><div className="build-bounty-actions"><Link href="/community">Post a bounty <Arrow /></Link><Link href="/community">Submit completed work <Arrow /></Link></div></div></section>
    <section className="sandbox"><div className="wrap sandbox-inner"><div><Eyebrow tone="lime">Flagship experiment</Eyebrow><h2>Payments, without the hand-waving.</h2><p>The Ghana Stablecoin Payments & Commerce Sandbox is deliberately a controlled prototype and research environment—not a real-money pilot, on/off-ramp or custody product.</p></div><div className="sandbox-orbit"><span>Merchant payments</span><span>Payment links</span><span>Receipts</span><span>Refunds</span><span>Reconciliation</span><i><img src="/solan_prorton.jpg" alt="Solana Proton" /></i></div></div></section><section className="build-cta"><p>Have a useful contribution?</p><Link href="/community">Bring it into the room <Arrow /></Link></section></main>
}

function Courses() {
  const [showEngineer, setShowEngineer] = useState(false)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setShowEngineer((current) => !current), 5000)
    return () => clearInterval(timer)
  }, [])
  const rustlings = ['Mutable bindings', 'Ownership and borrowing', 'Enums, match, Result and ?', 'Slices and zero-copy parsing', 'Structs, traits and generics', 'Collections, iterators and lifetimes', 'Checked arithmetic']
  const anchor = ['Account as state', 'Program vs account', 'PDA determinism', 'CPI router', 'Signer, owner and mutability checks', 'Confidential-transfer flow']
  const protocol = ['Fixed-point and economic modelling', 'Oracle confidence and stale-price checks', 'MEV and ordering', 'CPI and cross-program security', 'Upgrade authority and governance', 'Deployment, operations and review', 'Fuzz testing, ZK and optimisation']
  const systems = ['Threads and ownership', 'Shared state', 'Message passing', 'Durability and batching', 'Time, ordering and failure', 'Consensus', 'Validator internals', 'Async Rust with tokio']
  return <main className="courses-page"><section className="courses-hero"><div className="wrap"><div className="courses-hero-grid"><div><h1>{showEngineer ? <>Become a<br /><em>protocol</em><br />engineer.</> : <>Learn the<br /><em>reasoning</em><br />before the framework.</>}</h1><p>A test-driven Rust-to-Solana course that asks you to predict the state transition, write the smallest correct fix, and prove it with tests.</p><div className="courses-actions"><Button asChild><a href="https://github.com/stawuah/solana-ghana/blob/main/curriculum/README.md" target="_blank" rel="noreferrer">Open the repository <Arrow /></a></Button><a href="#rustlings-core" className="text-link">Start with Rustlings <Arrow /></a></div></div><div className="course-principle"><span>01</span><strong>Read the test<br />before the code.</strong><p>The compiler and the test suite are part of the lesson—not obstacles between you and an answer.</p></div></div><nav className="course-nav" aria-label="Course tracks"><a href="#rustlings-core"><b>01</b> Rustlings Core</a><a href="#anchor-core"><b>02</b> Anchor Core</a><a href="#protocol-core"><b>03</b> Protocol Core</a><a href="#systems-core"><b>04</b> Systems Core</a></nav></div></section>
    <section className="course-track rustlings" id="rustlings-core"><div className="wrap course-track-grid"><div className="track-sticky"><Eyebrow>Track 01 · before Anchor</Eyebrow><span className="track-kicker">RUSTLINGS</span><h2>Make Rust<br />feel <em>mechanical.</em></h2><p>Learn how Rust controls data access so ownership, borrowing and state transitions stop feeling like guesses.</p><a href="https://github.com/stawuah/solana-ghana/tree/main/curriculum/rustlings-core" target="_blank" rel="noreferrer">View Rustlings Core <Arrow /></a><a href={joinUrl()}>Learn in Builder Cloud <Arrow /></a></div><div className="track-content"><div className="study-note"><b>Study loop</b><span>Open one exercise → read the test → predict → replace <code>todo!()</code> → run <code>cargo test -p ex01-let-mut</code>.</span></div><pre className="course-code"><code>{`let owned = String::from("ghana");
let view = &owned[0..3];
println!("{view}");`}</code></pre><ol>{rustlings.map((item, index) => <li key={item}><b>{String(index + 1).padStart(2, '0')}</b><span>{item}</span><i>↘</i></li>)}</ol><aside><strong>Why this comes first</strong><p>Anchor programs are Rust state machines with account validation. When you can reason about ownership and state transitions, Anchor becomes a thin layer instead of a wall.</p></aside></div></div></section>
    <section className="course-track anchor" id="anchor-core"><div className="wrap course-track-grid"><div className="track-sticky"><Eyebrow>Track 02 · Solana by analogy</Eyebrow><span className="track-kicker">ANCHOR</span><h2>Turn lockers<br />into <em>state.</em></h2><p>Move from Rust fundamentals into accounts, PDAs, programs and constraints—one explicit state transition at a time.</p><a href="https://github.com/stawuah/solana-ghana/tree/main/curriculum/anchor-core" target="_blank" rel="noreferrer">View Anchor Core <Arrow /></a><a href={joinUrl()}>Learn in Builder Cloud <Arrow /></a></div><div className="track-content"><div className="study-note"><b>Mental model</b><span>An account is a locker. A program is the machine that can change it. An instruction is a request. A PDA is a locker with no private key.</span></div><pre className="course-code"><code>{`#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    pub system_program: Program<'info, System>,
}`}</code></pre><ol>{anchor.map((item, index) => <li key={item}><b>{String(index + 1).padStart(2, '0')}</b><span>{item}</span><i>↘</i></li>)}</ol><aside><strong>Capstone caution</strong><p>Confidential transfers can hide amounts. They do not automatically hide timing, intent, routing structure or failed attempt patterns.</p></aside></div></div></section>
    <section className="course-track protocol" id="protocol-core"><div className="wrap course-track-grid"><div className="track-sticky"><Eyebrow>Track 03 · production engineering</Eyebrow><span className="track-kicker">PROTOCOL</span><h2>Build around<br /><em>invariants.</em></h2><p>Learn the financial, security and operational reasoning behind production Solana programs before deployment machinery is added.</p><a href="https://github.com/stawuah/solana-ghana/tree/main/curriculum/protocol-core" target="_blank" rel="noreferrer">View Protocol Core <Arrow /></a><a href={joinUrl()}>Learn in Builder Cloud <Arrow /></a></div><div className="track-content"><div className="study-note"><b>Non-negotiable loop</b><span>Read the exercise README, explain the invariant, predict every test, implement one <code>todo!()</code>, then add the adversarial test.</span></div><pre className="course-code"><code>{`const SCALE: u128 = 1_000_000;
let shares = amount.checked_mul(SCALE)
    .and_then(|x| x.checked_div(price))?;`}</code></pre><ol>{protocol.map((item, index) => <li key={item}><b>{String(index + 1).padStart(2, '0')}</b><span>{item}</span><i>↘</i></li>)}</ol><aside><strong>The production question</strong><p>How do fixed-point math, rounding direction, oracle freshness and state sequencing affect whether a financial protocol remains solvent and safe?</p></aside></div></div></section>
    <section className="course-track systems" id="systems-core"><div className="wrap course-track-grid"><div className="track-sticky"><Eyebrow>Track 04 · off-chain and validators</Eyebrow><span className="track-kicker">SYSTEMS</span><h2>Run what<br />runs <em>Solana.</em></h2><p>Learn the threads, queues, networks and consensus rules behind production Solana infrastructure. Start any time after Rustlings Core.</p><a href="https://github.com/stawuah/solana-ghana/tree/main/curriculum/systems-core" target="_blank" rel="noreferrer">View Systems Core <Arrow /></a><a href={joinUrl()}>Learn in Builder Cloud <Arrow /></a></div><div className="track-content"><div className="study-note"><b>Working rule</b><span>Explain every lock order, queue bound and failure case out loud before you trust the code.</span></div><ol>{systems.map((item, index) => <li key={item}><b>{String(index + 1).padStart(2, '0')}</b><span>{item}</span><i>↘</i></li>)}</ol><aside><strong>Where this leads</strong><p>Finish with a capstone: a mini transaction pipeline, a Raft key-value store, a gossip network or a consensus simulator.</p></aside></div></div></section>
    <section className="course-close"><div className="wrap"><div><Eyebrow tone="light">A course with receipts</Eyebrow><h2>Do not race<br />the exercises.</h2></div><div><p>Every track rewards explanation, tests and deterministic fixes over copied answers. Finish with an artifact you can inspect, defend and build upon.</p><Button variant="lime" asChild><a href="https://github.com/stawuah/solana-ghana/blob/main/curriculum/README.md" target="_blank" rel="noreferrer">Read the full curriculum <Arrow /></a></Button></div></div></section></main>
}

function TeamApplication() {
  const { state, error, submit } = useFormPost('/api/applications/team')
  const sent = state === 'sent'
  return <form className="team-application" onSubmit={submit}>
    <Honeypot />
    <div className="form-field"><label htmlFor="team-name">Your name</label><input id="team-name" name="name" required autoComplete="name" placeholder="Full name" /></div>
    <div className="form-field"><label htmlFor="team-email">Email</label><input id="team-email" name="email" required type="email" autoComplete="email" placeholder="you@example.com" /></div>
    <div className="form-field form-field-wide"><label htmlFor="team-choice">Preferred team</label><select id="team-choice" name="team" required defaultValue=""><option value="" disabled>Choose a team</option>{TEAMS.map((team) => <option key={team}>{team}</option>)}</select></div>
    <div className="form-field form-field-wide"><label htmlFor="team-proof">What are you ready to contribute?</label><textarea id="team-proof" name="contribution" required rows="4" placeholder="Share your skills, a project, or the first milestone you would take on." /></div>
    <Button type="submit" disabled={state === 'sending'}>{sent ? 'Application received' : state === 'sending' ? 'Sending…' : 'Apply to a team'} <Arrow /></Button>
    <small role={error ? 'alert' : undefined}>{error || (sent ? 'Thanks. Shortlisted builders will be invited to an interview round before team placement.' : 'Selection is followed by an interview to understand readiness, fit, and commitment.')}</small>
  </form>
}

// Also the track id in Builder Cloud (builder-cloud/portal/lib/tracks.js).
const teamId = (title) => title.toLowerCase().replaceAll(' & ', '-').replaceAll(' ', '-')

function Security() {
  const teams = [
    ['01', 'Stablecoin Sandbox', 'The rails', 'Experiment with issuance, settlement, Token-2022 transfer hooks, confidential transfers, and PYUSD / USDC flows.', ['Shared sandbox with test tokens, faucet access, and devnet infra', 'Mentorship from ChainPay / Token-2022 build experience', 'A credible demo project for grant applications'], [['Token-2022 examples', 'https://solana.com/docs/programs/examples'], ['Confidential transfers skill', 'https://solana.com/skills'], ['Solana Foundation grants', 'https://solana.com/grants']]],
    ['02', 'Agentic Payments', 'The frontier', 'Build on x402 and MCP tooling for agents that can pay each other, with human-approved and delegated-wallet modes.', ['Direct access to ChainPay architecture as a working reference', 'AI credits for experiments, when a sponsor provides them', 'Visibility for Colosseum and hackathon submissions'], [['Solana x402 overview', 'https://solana.com/x402'], ['x402 getting started', 'https://solana.com/developers/guides/getstarted/intro-to-x402'], ['Network and token support', 'https://docs.x402.org/core-concepts/network-and-token-support']]],
    ['03', 'Tokenization', 'The assets', 'Bring real-world assets on-chain with Token-2022, in a safe devnet setting: issue, restrict, transfer and redeem.', ['A devnet project covering a full asset lifecycle', 'Practice with transfer rules, metadata and permissions', 'A published demo and short write-up in your name'], [['Token-2022 program', 'https://github.com/solana-program/token-2022'], ['Token extensions', 'https://solana.com/docs/tokens/extensions'], ['Protocol Core course', 'https://github.com/stawuah/solana-ghana/tree/main/curriculum/protocol-core']]],
    ['04', 'Mobile & Consumer', 'The face', 'Ship usable Solana apps for Ghana and beyond, with access to Solana Mobile / Seeker and a path toward App Store and Play Store distribution.', ['Ghana Solana Community dApp Store / Publisher account', 'Seeker testing, when devices are available', 'Zero commission on dApp Store distribution'], [['Publisher portal', 'https://publish.solanamobile.com'], ['dApp Store developer docs', 'https://docs.solanamobile.com/solana-mobile-stack/dapp-store'], ['Mobile builder grants', 'https://solanamobile.com/developers']]],
    ['05', 'Core Research', 'The foundation', 'A small team that reads deeply, tests ideas on devnet and publishes what it finds, from network internals to tokenization and stablecoins.', ['Work closely with the organizing team on one research question', 'A public research report with your name on it', 'Filled last, from builders who stand out across the other teams'], [['Agave validator source', 'https://github.com/anza-xyz/agave'], ['Solana improvement documents', 'https://github.com/solana-foundation/solana-improvement-documents'], ['Systems Core course', 'https://github.com/stawuah/solana-ghana/tree/main/curriculum/systems-core']]],
  ]
  return <main className="teams-page"><section className="teams-hero wrap"><AdinkraSymbol kind="akoma-ntoaso" label="Akoma Ntoaso symbol" /><div><Eyebrow>Community super team</Eyebrow><h1>Five teams.<br /><em>One stack.</em></h1><p>Specialists build independently, then plug into each other: research lays the foundation, tokenization and the sandbox move value, agents use it, and mobile puts it in people’s hands.</p><div className="team-stack-nav"><a href="#stablecoin-sandbox">Sandbox</a><a href="#agentic-payments">Agentic</a><a href="#tokenization">Tokenization</a><a href="#mobile-consumer">Mobile</a><a href="#core-research">Research</a></div></div><div className="stack-visual" aria-label="Team stack"><span>Mobile & Consumer</span><span>Agentic Payments</span><span>Stablecoin Sandbox</span><span>Tokenization</span><span>Core Research</span></div></section>
    <section className="team-grid wrap">{teams.map(([n, title, kicker, desc, benefits, resources]) => <article id={teamId(title)} key={title}><div className="team-card-top"><b>{n}</b><Eyebrow>{kicker}</Eyebrow></div><h2>{title}</h2><p>{desc}</p><strong className="team-benefit-label">What members get</strong><ul>{benefits.map((item) => <li key={item}>{item}</li>)}</ul><div className="team-resources"><b>Reference links</b>{resources.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label} <Arrow /></a>)}</div><div className="team-actions"><a href={joinUrl(teamId(title))}>Start this track <Arrow /></a><a href="#apply">Apply to join <Arrow /></a></div></article>)}</section>
    <section className="teams-benefits"><div className="wrap"><Eyebrow>What you unlock</Eyebrow><h2>Opportunity follows<br /><em>contribution.</em></h2><div className="benefit-strip"><span>Mobile builders <b>A path to the Solana dApp Store</b></span><span>AI builders <b>x402 and MCP reference code</b></span><span>Sandbox builders <b>Token-2022 and stablecoin lab access</b></span><span>Tokenization builders <b>A full asset lifecycle on devnet</b></span><span>Researchers <b>A published report</b></span><span>Every builder <b>Demo Day and a public write-up</b></span></div></div></section>
    <section className="team-process wrap"><div><Eyebrow>How selection works</Eyebrow><h2>Ready is<br /><em>demonstrated.</em></h2></div><ol><li><b>01</b><span>Choose the team where your skills and curiosity have the clearest fit.</span></li><li><b>02</b><span>Submit the short application with one concrete contribution you can own.</span></li><li><b>03</b><span>Shortlisted builders join an interview round to show readiness and working style.</span></li><li><b>04</b><span>Team leads align you to a milestone and the next shared demo day.</span></li></ol></section>
    <section className="team-apply" id="apply"><div className="wrap"><div><Eyebrow tone="light">Join the stack</Eyebrow><h2>Pick a lane.<br /><em>Bring proof.</em></h2><p>Applications are reviewed by the organizing circle. Team placement is confirmed after the interview round.</p></div><TeamApplication /></div></section></main>
}

function Events() {
  const events = [
    ['01', 'Campus Tour', 'We visit campuses with Dev3 Pack to introduce Solana development and meet the first student ambassadors.', 'Early 2027 · Campuses', 'VISIT'],
    ['02', 'Akwaaba Meetup (Virtual)', 'Our first online meetup: meet the community, see what builders are working on and find your team. The date will be announced during the tour.', 'After the tour · Virtual', 'AKWAABA'],
    ['03', 'Six-Week Solana Core Cohort', 'Learn Solana fundamentals with a group, then finish with a capstone project you can show.', 'Second quarter · Course', 'LEARN'],
    ['04', 'First Physical Meetup', 'Ambassadors, graduates and curious students in one room, and the launch of the five build teams.', 'Mid-year · In person', 'MEET'],
    ['05', 'Build Teams and Demo Day', 'Each team works towards a devnet demo and a short write-up, then presents it at Demo Day.', 'Third quarter · Build', 'SHIP'],
  ]
  return <main className="events-page"><section className="events-hero wrap"><AdinkraSymbol kind="gye-nyame" label="Gye Nyame symbol" /><Eyebrow>2027 programme</Eyebrow><h1>Meet.<br />Make.<br /><em>Show it.</em></h1><p>A lean, repeatable structure with one purpose: turn attendees into contributors.</p><div className="programme-flow"><span>Meetup</span><i>→</i><span>Workshop</span><i>→</i><span>Build sprint</span><i>→</i><span>Demo</span></div></section><section className="event-timeline wrap">{events.map(([n, t, d, type, word]) => <article key={n}><div className="event-dot"><b>{n}</b></div><div className="event-main"><Eyebrow>{type}</Eyebrow><h2>{t}</h2><p>{d}</p><Link href="/community">Raise your hand <Arrow /></Link></div><div className="event-art"><span>{word}</span></div></article>)}</section><section className="future-event"><div className="wrap"><Eyebrow>Also on the list</Eyebrow><h2>Build nights and field tests</h2><p>Two smaller sessions we want to run with the community: a Faucet &amp; Wallet Build Night to improve shared onboarding tools, and the Africa Solana Speed Test, a public dataset of network performance measured from Ghana.</p><span className="future-tag">Dates not set</span><Link className="future-event-link" href="/community">Help run one <Arrow /></Link></div></section><section className="events-join"><h2>Be there before<br />it gets loud.</h2><Signup tone="light" /></section></main>
}

function AmbassadorForm() {
  const { state, error, submit } = useFormPost('/api/applications/ambassador')
  const sent = state === 'sent'
  return <form className="ambassador-form" onSubmit={submit}>
    <Honeypot />
    <div className="form-field"><label htmlFor="ambassador-name">Your name</label><input id="ambassador-name" name="name" required autoComplete="name" placeholder="Your full name" /></div>
    <div className="form-field"><label htmlFor="ambassador-email">Email address</label><input id="ambassador-email" name="email" required type="email" autoComplete="email" placeholder="you@example.com" /></div>
    <div className="form-field"><label htmlFor="ambassador-university">University</label><input id="ambassador-university" name="university" required placeholder="Your university" /></div>
    <div className="form-field"><label htmlFor="ambassador-github">GitHub or portfolio</label><input id="ambassador-github" name="github" placeholder="https://github.com/your-name" /></div>
    <div className="form-field form-field-wide"><label htmlFor="ambassador-plan">What would you build on campus?</label><textarea id="ambassador-plan" name="plan" required rows="4" placeholder="A workshop, club, build night, or another useful first move." /></div>
    <Button type="submit" disabled={state === 'sending'}>{sent ? 'Interest noted' : state === 'sending' ? 'Sending…' : 'Join the founding programme'} <Arrow /></Button>
    <small role={error ? 'alert' : undefined}>{error || (sent ? 'Thanks. Your application is in — founding applications are reviewed manually and we will follow up about next steps.' : 'Founding applications are reviewed manually. We will only use these details for programme follow-up.')}</small>
  </form>
}

function Ambassadors() {
  const benefits = [
    ['Founding Ambassador status', 'Be publicly credited as a Founding Ambassador across Solana Ghana reports and communications.'],
    ['Official Discord role', 'A direct line to the core team and the broader Solana Ghana community.'],
    ['Starter curriculum pack', 'Our open-source Rust-to-Solana curriculum, presentation material, and workshop templates ready for campus.'],
    ['Chartered Solana club', 'Support to formally register a Solana club at your university within the Solana Ghana network.'],
    ['Priority mentorship', '1:1 sessions with the core team and ecosystem builders as the programme grows.'],
    ['Real builder experience', 'Run workshops, build nights, and events that belong on your GitHub and CV.'],
    ['Colosseum builder network', 'Connection to the global Solana builder community through Colosseum’s directory.'],
    ['Devnet tools and RPC access', 'Covered RPC endpoint costs so you and your students are not blocked during build nights.'],
  ]
  return <main className="ambassadors-page"><section className="ambassadors-hero wrap"><div><Eyebrow>Founding Ambassador Programme</Eyebrow><h1>Start a Solana<br /><em>room of your own.</em></h1><p>Bring useful Solana learning, real builder practice, and a durable community to your university.</p></div><div className="ambassador-orbit" aria-hidden="true"><span>Campus</span><i><img src="/dame-dame-medium.png" alt="" /></i><span>Network</span></div></section><section className="ambassador-benefits wrap"><div className="benefit-intro"><Eyebrow>What you receive</Eyebrow><h2>More than a title.</h2><p>Founding Ambassadors get the tools, access, and public credit to make a real contribution on campus.</p></div><div className="benefit-grid">{benefits.map(([title, detail], index) => <article key={title}><b>{String(index + 1).padStart(2, '0')}</b><h3>{title}</h3><p>{detail}</p></article>)}</div></section><section className="ambassador-apply"><div className="wrap"><div><Eyebrow tone="light">Become an ambassador</Eyebrow><h2>Make the first<br />useful move.</h2><p>You do not need to arrive with a finished club. You need the intent to convene, learn in public, and help other builders ship.</p></div><AmbassadorForm /></div></section></main>
}

function Bounties() {
  const groups = [
    ['Active bounties', 'Open opportunities will appear here when verified. We will not invent rewards, deadlines, or ecosystem partnerships.', 'No active bounties published yet.'],
    ['Community bounties', 'Tasks created by Solana Ghana or local builders for useful, reviewable public work.', 'Community bounty board is being prepared.'],
    ['Past bounties', 'Completed work, public receipts, and credited winners.', 'No completed bounties yet.'],
  ]
  return <main className="bounties-page"><section className="bounties-hero wrap"><Eyebrow>Builder opportunities</Eyebrow><h1>Earn by making<br /><em>useful things.</em></h1><p>A single, honest place for Ghanaian builders to find ecosystem work, contribute visibly, and earn when verified opportunities are available.</p><div className="bounty-actions"><a href="#submit-bounty">Submit a bounty <Arrow /></a><a href="#submit-work">Submit your work <Arrow /></a></div></section><section className="bounty-groups wrap">{groups.map(([title, intro, empty]) => <article key={title}><Eyebrow>{title}</Eyebrow><h2>{title}</h2><p>{intro}</p><div className="bounty-empty"><strong>{empty}</strong><span>Every published card will show reward, deadline, difficulty, skills, and a clear apply or submit action.</span></div></article>)}</section><section className="bounty-submit" id="submit-bounty"><div className="wrap"><div><Eyebrow>Post an opportunity</Eyebrow><h2>Have work that needs a builder?</h2><p>Bring a specific outcome, reward, deadline, and review path. We will only list bounties that give builders clear terms.</p></div><Link href="/community" className="text-link">Contact the community team <Arrow /></Link></div></section><section className="work-submit wrap" id="submit-work"><Eyebrow>Builder receipts</Eyebrow><h2>Completed a bounty?</h2><p>Submission will collect a GitHub link, demo, pull request, and the bounty reference once the first verified opportunity is live.</p></section></main>
}

function Hubs() {
  const learning = ['Beginner', 'Rust', 'Anchor', 'Frontend', 'Solana programs', 'DeFi', 'AI × Solana', 'Agentic payments']
  const opportunities = ['Grants', 'Hackathons', 'Bounties', 'Jobs', 'Fellowships', 'Ambassador programs']
  return <main className="hubs-page"><section className="hubs-hero wrap"><Eyebrow>Resource directories</Eyebrow><h1>Find the next<br /><em>useful path.</em></h1><p>Two practical hubs for Ghanaian builders: one for learning the work, one for finding the opportunities that follow it.</p></section><section className="hub-section wrap"><div><Eyebrow>Learning Hub</Eyebrow><h2>Learn by<br />building.</h2><p>Resources will be organised around the skills that let a new builder become useful quickly.</p></div><div className="hub-list">{learning.map((item, index) => <Link href="/learn" key={item}><b>{String(index + 1).padStart(2, '0')}</b><span>{item}</span><Arrow /></Link>)}</div></section><section className="hub-section opportunities wrap"><div><Eyebrow>Opportunities Hub</Eyebrow><h2>Turn skill into<br />a next step.</h2><p>Verified calls and pathways will be added as they are confirmed—without inflated claims or stale listings.</p></div><div className="hub-list">{opportunities.map((item, index) => <Link href={item === 'Bounties' ? '/bounties' : item === 'Ambassador programs' ? '/ambassadors' : '/community'} key={item}><b>{String(index + 1).padStart(2, '0')}</b><span>{item}</span><Arrow /></Link>)}</div></section></main>
}

function Community() {
  return <main className="community-page"><section className="community-hero wrap"><div><Eyebrow>Four people, one starting point</Eyebrow><h1>A local signal<br />with <em>global reach.</em></h1><p>We are building independently and deliberately: a durable place for Ghanaian builders to find each other and the wider Solana ecosystem.</p></div><div className="community-logo"><img src="/solana_ghana.jpeg" alt="Solana Ghana Community mark" /><span>BUILD · CONNECT · EMPOWER</span></div></section><section className="team-wrap"><div className="wrap"><Eyebrow>The founding circle</Eyebrow><h2>Start with<br />who is here.</h2><div className="team-orbit"><svg viewBox="0 0 1000 280" preserveAspectRatio="none" aria-hidden="true"><path d="M0,160 C180,20 340,280 510,135 S770,5 1000,155" /></svg>{[['KA','Kwasi Awuah','Outreach + technical mentorship'],['BR','BR1ANTT_','Community'],['+','Founding role','To be confirmed'],['+','Founding role','To be confirmed']].map(([initial,name,role], i) => <article key={i}><div className={`person p${i}`}>{initial}</div><h3>{name}</h3><p>{role}</p></article>)}</div></div></section><section className="join-grid wrap" id="join"><div><Eyebrow>Find the channel</Eyebrow><h2>The room is<br />taking shape.</h2><p>Choose a channel. We’ll share the earliest event and build information with the founding community first.</p></div><div className="channels"><a href="https://t.me/solanaghanacommunity" target="_blank" rel="noreferrer"><b>Telegram</b><span>For the quick signal <Arrow /></span></a><a href="https://chat.whatsapp.com/JTaWqtd3YK78ZMHhChc9Z5?mode=gi_t" target="_blank" rel="noreferrer"><b>WhatsApp</b><span>For the community room <Arrow /></span></a><a href={REPO} target="_blank" rel="noreferrer"><b>GitHub</b><span>For the work itself <Arrow /></span></a></div></section><section className="community-statement"><div><Eyebrow tone="light">Where this points</Eyebrow><h2>Superteam Ghana is an outcome we build toward—not a title we borrow.</h2><p>Independent community initiative. Official recognition and representation will follow written authorization.</p></div><Signup /></section></main>
}

function WelcomeSplash() {
  const [visible, setVisible] = useState(true)
  useEffect(() => { const timer = setTimeout(() => setVisible(false), 5000); return () => clearTimeout(timer) }, [])
  if (!visible) return null
  return <div className="welcome-splash" role="status" aria-label="Solana Ghana"><div className="splash-flag" /><div className="splash-rain" aria-hidden="true">{Array.from({ length: 24 }, (_, index) => <span key={index}>🎉</span>)}</div><img src="/solana_middle_image.png" alt="Solana Ghana" /></div>
}

export function CommunitySite({ page }) {
  const [open, setOpen] = useState(false)
  const pages = { home: <Home />, learn: <Learn />, courses: <Courses />, build: <Build />, ambassadors: <Ambassadors />, security: <Security />, events: <Events />, community: <Community /> }
  return <div className={`site ${pageTheme[page]}`}><Header page={page} open={open} setOpen={setOpen} />{pages[page]}<Footer /></div>
}
