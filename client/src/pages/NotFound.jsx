import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Brand from '../components/Brand.jsx';

export default function NotFound() {
  return (
    <div className="mx-auto grid min-h-screen max-w-3xl content-start gap-6 px-6 py-8">
      <Brand />
      <main className="grid justify-items-start gap-4 pt-[15vh]">
        <h1 className="text-sheen font-display text-4xl font-bold tracking-tight">This page doesn&rsquo;t exist.</h1>
        <p className="text-muted-foreground">The link may be old or mistyped.</p>
        <Button asChild variant="brand" size="lg">
          <Link to="/">Go to your dashboard</Link>
        </Button>
      </main>
    </div>
  );
}
