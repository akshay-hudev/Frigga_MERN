import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
    <div className="auth">
      <AuthAside />
      <main className="auth-main">
        <form className="auth-form" onSubmit={submit} noValidate aria-labelledby="auth-title">
          <h1 id="auth-title" className="auth-title">
            {copy.title}
          </h1>
          <p className="auth-sub">{copy.subtitle}</p>
          <Alert onClose={() => setFormError('')}>{formError}</Alert>

          {fields.map((f) => {
            const describedBy = errors[f.name] ? `${f.name}-error` : f.hint ? `${f.name}-hint` : undefined;
            return (
              <FormField key={f.name} label={f.label} name={f.name} error={errors[f.name]} hint={f.hint}>
                <input
                  className="control"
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

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? copy.busy : copy.submit}
          </button>
          {demo && (
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => {
                setValues((v) => ({ ...v, ...demo }));
                setErrors({});
              }}
            >
              Fill in the demo account
            </button>
          )}
          <p className="auth-switch">
            {copy.switchText} <Link to={copy.switchLink.to}>{copy.switchLink.label}</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
