import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ActivityIcon, ArrowRightIcon, CalendarIcon, CheckIcon, ChevronDownIcon,
  FileTextIcon, PillIcon, PlusIcon, StethoscopeIcon, UserIcon, XIcon,
} from '../components/common/Icons';
import doctor from '../assets/carepoint-doctor.webp';
import practice from '../assets/carepoint-practice.webp';
import './LandingPage.css';

const links = [
  ['home', 'Home'],
  ['features', 'Features'],
  ['how-it-works', 'How it works'],
  ['for-doctors', 'For doctors'],
  ['faq', 'FAQ'],
];

const features = [
  ['Appointments', 'Choose a time that fits your schedule.'],
  ['Medical records', 'Keep your visit history and reports together.'],
  ['Prescriptions', 'Check medication details after each visit.'],
  ['Private documents', 'Choose which files to share with your doctor.'],
];

const steps = [
  {
    title: 'Create your account',
    description: 'Select Patient when you sign up, then add your contact details and health history to your profile.',
    preview: 'My profile',
    rows: [[UserIcon, 'Personal details'], [ActivityIcon, 'Health history']],
  },
  {
    title: 'Book a clinic visit',
    description: 'Compare consultation fees, choose a clinic and select an available time. Track the status of your request in My Appointments.',
    preview: 'My appointments',
    rows: [[StethoscopeIcon, 'General medicine'], [CalendarIcon, 'Tuesday, 10:30 AM']],
  },
  {
    title: 'Follow up after your visit',
    description: 'Review your doctor’s notes and prescriptions. Upload reports to share at your next appointment.',
    preview: 'My records',
    rows: [[FileTextIcon, 'Visit notes'], [PillIcon, 'Prescriptions']],
  },
] as const;

const questions = [
  ['Do I need an account to book a visit?', 'Yes. Create a patient account or sign in to see available times, request an appointment and track its status.'],
  ['How do I know if my appointment is confirmed?', 'Open My Appointments to check the latest status. A pending request is still waiting for the doctor’s approval.'],
  ['Where can I see my prescriptions?', 'Sign in as a patient and open My Prescriptions. You can review the medication details your doctor added during your visit.'],
  ['Can I share a report with my doctor?', 'Yes. Upload a PDF or image in My Documents and choose which files to share with the doctor for your appointment.'],
  ['How do I join CarePoint as a doctor?', 'Register as a doctor and provide your specialty and license details. Once your application is approved, you can manage your schedule and patient visits.'],
];

function Brand() {
  return (
    <a href="#home" className="cp-brand" aria-label="CarePoint home">
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path fill="currentColor" d="M12.5 6a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v6.5H34a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5h-6.5V34a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5v-6.5H6a5 5 0 0 1-5-5v-5a5 5 0 0 1 5-5h6.5Z" />
        <path fill="white" d="M20 27.8C17.8 26 11.5 22 11.5 17.4a4.7 4.7 0 0 1 8.5-2.8 4.7 4.7 0 0 1 8.5 2.8C28.5 22 22.2 26 20 27.8Z" />
      </svg>
      CarePoint
    </a>
  );
}

function GetStarted() {
  return <Link className="cp-button" to="/register?role=Patient">Get started <ArrowRightIcon aria-hidden="true" size={20} /></Link>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('home');
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id)!);
    function updateSection() {
      const cutoff = (header.current?.offsetHeight ?? 0) + 24;
      const active = sections.filter(section => section.getBoundingClientRect().top <= cutoff);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      setCurrent(atEnd ? 'faq' : active[active.length - 1]?.id ?? 'home');
    }
    updateSection();
    window.addEventListener('scroll', updateSection, { passive: true });
    return () => window.removeEventListener('scroll', updateSection);
  }, []);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);

  return (
    <header className="cp-header" ref={header} onKeyDown={event => {
      if (open && event.key === 'Escape') {
        setOpen(false);
        menu.current?.focus();
      }
    }} onClick={event => {
      if ((event.target as Element).closest('a')) setOpen(false);
    }}>
      <div className="cp-wrap cp-bar">
        <Brand />
        <button className="cp-toggle" ref={menu} aria-expanded={open} aria-controls="cp-navigation"
          aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <XIcon /> : <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 6h18M3 12h18M3 18h18" /></svg>}
        </button>
        <nav id="cp-navigation" aria-label="Main" className={open ? 'cp-open' : ''}>
          {links.map(([id, title]) => <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}>{title}</a>)}
          <Link className="cp-mobile-login" to="/login">Sign in</Link>
        </nav>
        <div className="cp-account">
          <Link to="/login">Sign in</Link>
          <GetStarted />
        </div>
      </div>
    </header>
  );
}

function HeroPortrait() {
  return (
    <div className="cp-art" aria-hidden="true">
      <div className="cp-halo" />
      <svg className="cp-trace" viewBox="0 0 800 180" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 99h57l13-20 18 45 18-82 20 112 16-55h388c44 0 78-36 75-56-3-21-29-23-35-1-9-20-35-14-33 6 2 25 48 51 77 51h28l13-25 16 48 17-94 21 128 15-57h68" />
      </svg>
      <PlusIcon className="cp-cross cp-cross-one" />
      <PlusIcon className="cp-cross cp-cross-two" />
      <PlusIcon className="cp-cross cp-cross-three" />
      <img src={doctor} width="1073" height="1466" alt="" fetchPriority="high" />
      <div className="cp-verified">
        <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor">
          <path d="M13 3a4.5 4.5 0 0 1 6 0l2 1.5 2.5.2a4.5 4.5 0 0 1 4 4l.2 2.5L29 13a4.5 4.5 0 0 1 0 6l-1.5 2-.2 2.5a4.5 4.5 0 0 1-4 4l-2.5.2L19 29a4.5 4.5 0 0 1-6 0l-2-1.5-2.5-.2a4.5 4.5 0 0 1-4-4l-.2-2.5L3 19a4.5 4.5 0 0 1 0-6l1.5-2 .2-2.5a4.5 4.5 0 0 1 4-4l2.5-.2Z" />
          <path d="m10.5 16 3.7 3.8 7.3-7.6" stroke="white" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Verified doctors
      </div>
      <div className="cp-confirmation">
        <span><CalendarIcon size={24} /><CheckIcon size={14} /></span>
        <div>Appointment confirmed<small>Today, 10:30 AM</small></div>
      </div>
    </div>
  );
}

function Walkthrough() {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  return (
    <section id="how-it-works" className="cp-guide">
      <div className="cp-wrap cp-pair">
        <div>
          <h2>How it works</h2>
          <ol>
            {steps.map(({ title, description }, i) => (
              <li key={title}>
                <button aria-expanded={index === i} aria-disabled={index === i} aria-controls={'step-' + i} onClick={() => setIndex(i)}>
                  <span>{i + 1}</span>{title}<ChevronDownIcon aria-hidden="true" />
                </button>
                <p id={'step-' + i} hidden={index !== i}>{description}</p>
              </li>
            ))}
          </ol>
          <GetStarted />
        </div>
        <div className="cp-demo" aria-hidden="true">
          <div className="cp-preview" key={index}>
            <div className="cp-preview-label"><ActivityIcon /> CarePoint</div>
            <strong>{step.preview}</strong>
            {step.rows.map(([Icon, label]) => (
              <div className="cp-preview-row" key={label}><Icon size={22} />{label}<CheckIcon /></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="cp" id="home">
      <a className="cp-skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <section className="cp-hero">
          <div className="cp-wrap cp-intro">
            <div className="cp-copy">
              <span className="cp-kicker"><ActivityIcon size={18} aria-hidden="true" /> Patient &amp; doctor portal</span>
              <h1>Your health,<br /><em>in one place.</em></h1>
              <p>Book appointments, access medical records, and manage your prescriptions with CarePoint.</p>
              <div className="cp-actions">
                <GetStarted />
                <a href="#how-it-works"><span><ArrowRightIcon size={18} aria-hidden="true" /></span>How it works</a>
              </div>
            </div>
            <HeroPortrait />
          </div>
        </section>

        <section id="features" aria-label="Features" className="cp-wrap cp-features">
          {features.map(([title, description]) => (
            <div key={title}>
              <span aria-hidden="true" />
              <div><h2>{title}</h2><p>{description}</p></div>
            </div>
          ))}
        </section>

        <Walkthrough />

        <section id="for-doctors" className="cp-wrap cp-pair cp-practice">
          <img src={practice} width="1100" height="733" alt="" loading="lazy" />
          <div>
            <span className="cp-kicker"><StethoscopeIcon size={19} aria-hidden="true" /> For doctors</span>
            <h2>Manage your practice<br /> with CarePoint</h2>
            <p>Set your clinic hours and fees, review appointment requests, and keep patient notes and prescriptions together.</p>
            <Link className="cp-button" to="/register?role=Doctor">Join as a doctor <ArrowRightIcon aria-hidden="true" /></Link>
          </div>
        </section>

        <section id="faq" className="cp-wrap cp-faq">
          <h2>Frequently asked questions</h2>
          <div>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<PlusIcon aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

      </main>
      <footer className="cp-footer">
        <div className="cp-wrap">
          <div className="cp-directory">
            <div>
              <Brand />
              <p>One place for patients and doctors to manage care between visits.</p>
              <GetStarted />
            </div>
            <nav aria-label="Patients">
              <h2>Patients</h2>
              <a href="#how-it-works">How it works</a>
              <Link to="/register?role=Patient">Create an account</Link>
              <Link to="/login">Patient sign in</Link>
            </nav>
            <nav aria-label="Doctors">
              <h2>Doctors</h2>
              <a href="#for-doctors">Practice tools</a>
              <Link to="/register?role=Doctor">Join as a doctor</Link>
              <Link to="/login">Doctor sign in</Link>
            </nav>
            <nav aria-label="Help">
              <h2>Help</h2>
              <a href="#faq">Common questions</a>
              <Link to="/forgot-password">Reset password</Link>
            </nav>
          </div>
          <div className="cp-legal">
            <small>© {new Date().getFullYear()} CarePoint. All rights reserved.</small>
            <a href="#home">Back to top <ArrowRightIcon aria-hidden="true" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
