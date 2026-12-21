import AuthForm from './AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validateLogin } from '../utils/validation.js';

const fields = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', placeholder: 'you@example.com' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
];

// Seeded by the server's demo data, so reviewers can look around without signing up.
const DEMO = { email: 'demo@spendwise.app', password: 'demo1234' };

export default function Login() {
  const { login } = useAuth();
  return <AuthForm mode="login" fields={fields} validate={validateLogin} onSubmit={login} demo={DEMO} />;
}
