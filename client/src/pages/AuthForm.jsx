import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';
import { ApiError } from '../api/client.js';

/** Shared layout and submit logic for the login and register pages. */
export default function AuthForm({ mode, fields, validate, onSubmit }) {
  const isLogin = mode === 'login';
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
    <div className="auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">{isLogin ? 'Log in to see your spending.' : 'Track expenses and stay within budget.'}</p>
        <Alert onClose={() => setFormError('')}>{formError}</Alert>

        {fields.map((f) => (
          <FormField key={f.name} label={f.label} name={f.name} error={errors[f.name]} hint={f.hint}>
            <input
              id={f.name}
              name={f.name}
              type={f.type || 'text'}
              autoComplete={f.autoComplete}
              value={values[f.name]}
              onChange={change}
              aria-invalid={Boolean(errors[f.name])}
              aria-describedby={errors[f.name] ? `${f.name}-error` : undefined}
            />
          </FormField>
        ))}

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
        </button>
        <p className="center small">
          {isLogin ? (
            <>New here? <Link to="/register">Create an account</Link></>
          ) : (
            <>Already have an account? <Link to="/login">Log in</Link></>
          )}
        </p>
      </form>
    </div>
  );
}
