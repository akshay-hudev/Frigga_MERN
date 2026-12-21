import { Link } from 'react-router-dom';

/** The ₹ mark and wordmark. `inverse` is for dark backgrounds. */
export default function Brand({ inverse = false }) {
  return (
    <Link to="/" className={`brand${inverse ? ' brand-inverse' : ''}`}>
      <span className="brand-mark" aria-hidden="true">
        ₹
      </span>
      SpendWise
    </Link>
  );
}
