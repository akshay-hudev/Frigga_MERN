import { Link } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';

export default function NotFound() {
  return (
    <>
      <AppHeader />
      <main className="page not-found">
        <h1 className="hero-title">This page doesn&rsquo;t exist.</h1>
        <p className="hero-detail">The link may be old or mistyped.</p>
        <Link className="btn btn-primary" to="/">
          Go to your dashboard
        </Link>
      </main>
    </>
  );
}
