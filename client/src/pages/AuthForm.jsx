import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Brand from '../components/Brand.jsx';
import AuthAside from '../components/AuthAside.jsx';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';
import { ApiError } from '../api/client.js';

const COPY = {
  login: {
    title: 'Log in',
    subtitle: 'See what’s left this month.',
    submit: 'Log in',
    busy: 'Logging in…',
    switchText: 'New to SpendWise?',
    switchLink: { to: '/register', label: 'Create an account' },
  },
  register: {
    title: 'Create your account',
    subtitle: 'Set a monthly budget and log what you spend.',
    submit: 'Create account',
    busy: 'Creating your account…',
    switchText: 'Already have an account?',
    switchLink: { to: '/login', label: 'Log in' },
  },
};

/** Shared layout and submit logic for the login and register pages. */
export default function AuthForm({ mode, fields, validate, onSubmit, demo }) {
  const copy = COPY[mode];
  const [values, setValues] = useState(Object.fromEntries(fields.map((f) => [f.name, ''])));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const change = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((errs) => ({ ...errs, [e.target.name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setFormError('');
    try {
      await onSubmit(values);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.details?.length) setErrors(err.fieldErrors());
      setFormError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <AuthAside />
      <main className="grid place-items-center px-4 py-10 sm:px-6">
        <div className="grid w-full max-w-[400px] gap-8">
          <Brand className="justify-self-center lg:hidden" />
          <form
            className="grid gap-5 rounded-2xl border bg-card p-6 shadow-[0_24px_60px_rgb(0_0_0/0.4)] sm:p-8"
            onSubmit={submit}
            noValidate
            aria-labelledby="auth-title"
          >
            <div className="grid gap-1">
              <h1 id="auth-title" className="font-display text-[28px] leading-9 font-bold tracking-tight">
                {copy.title}
              </h1>
              <p className="text-muted-foreground">{copy.subtitle}</p>
            </div>
            <Alert onClose={() => setFormError('')}>{formError}</Alert>

            {fields.map((f) => {
              const describedBy = errors[f.name] ? `${f.name}-error` : f.hint ? `${f.name}-hint` : undefined;
              return (
                <FormField key={f.name} label={f.label} name={f.name} error={errors[f.name]} hint={f.hint}>
                  <Input
                    className="h-10"
                    id={f.name}
                    name={f.name}
                    type={f.type || 'text'}
                    autoComplete={f.autoComplete}
                    placeholder={f.placeholder}
                    value={values[f.name]}
                    onChange={change}
                    aria-invalid={Boolean(errors[f.name])}
                    aria-describedby={describedBy}
                  />
                </FormField>
              );
            })}

            <div className="grid gap-3">
              <Button type="submit" variant="brand" size="lg" disabled={submitting}>
                {submitting ? copy.busy : copy.submit}
              </Button>
              {demo && (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="border-dashed bg-transparent hover:bg-white/5"
                  onClick={() => {
                    setValues((v) => ({ ...v, ...demo }));
                    setErrors({});
                  }}
                >
                  Fill in the demo account
                </Button>
              )}
            </div>
            <p className="text-center text-sm text-muted-foreground">
              {copy.switchText}{' '}
              <Link to={copy.switchLink.to} className="font-bold text-primary hover:underline">
                {copy.switchLink.label}
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
