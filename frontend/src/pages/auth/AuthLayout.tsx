import { useState, type ReactNode, type ComponentProps } from 'react';
import { Brand } from '../../components/common/Brand';
import { ArrowRightIcon, EyeIcon, EyeOffIcon, MailIcon, PlusIcon } from '../../components/common/Icons';
import artwork from '../../assets/carepoint-account.webp';
import './auth.css';

interface LayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  wide?: boolean;
}

export function AuthLayout({ title, description, children, wide }: LayoutProps) {
  return (
    <main className="auth-shell">
      <div className="auth-panel">
        <Brand />
        <section className={'auth-content page-enter' + (wide ? ' auth-wide' : '')}>
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
        </section>
      </div>
      <aside className="auth-visual" aria-hidden="true">
        <div className="auth-illustration">
          <PlusIcon className="auth-plus" />
          <PlusIcon className="auth-plus" />
          <img src={artwork} width="850" height="850" alt="" />
        </div>
        <p>Your health,<br /><em>in one place.</em></p>
      </aside>
    </main>
  );
}

type FieldProps = ComponentProps<'input'> & {label: string; error?: string; action?: ReactNode};

export function AuthField({ label, error, action, type, name, ...input }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const secret = type === 'password';
  return (
    <div className="form-group">
      <div className="auth-label">
        <label className="form-label" htmlFor={name}>{label}</label>
        {action}
      </div>
      <div className="auth-input">
        {type === 'email' && <MailIcon aria-hidden="true" size={19} />}
        {secret && (
          <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="10" width="16" height="11" rx="3" /><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3" />
          </svg>
        )}
        <input {...input} type={secret && visible ? 'text' : type} id={name} name={name} className="form-input"
          aria-invalid={!!error} aria-describedby={error ? name + '-error' : undefined} />
        {secret && (
          <button type="button" onClick={() => setVisible(!visible)}
            aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}>
            {visible ? <EyeOffIcon size={19} /> : <EyeIcon size={19} />}
          </button>
        )}
      </div>
      {error && <span className="form-error" role="alert" id={name + '-error'}>{error}</span>}
    </div>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button className="btn btn-primary auth-submit" type="submit" disabled={busy}>
      {children}{!busy && <ArrowRightIcon size={20} aria-hidden="true" />}
    </button>
  );
}
