import AuthForm from './AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validateRegister } from '../utils/validation.js';

const fields = [
  { name: 'name', label: 'Name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', placeholder: 'you@example.com' },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'new-password',
    hint: 'At least 8 characters, with a letter and a number',
  },
];

export default function Register() {
  const { register } = useAuth();
  return <AuthForm mode="register" fields={fields} validate={validateRegister} onSubmit={register} />;
}
