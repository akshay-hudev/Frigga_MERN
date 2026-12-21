import { useState } from 'react';
import { ChartSpline, CirclePlus, LayoutDashboard, LogOut, Menu, ReceiptText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from 'cn';
import Brand from './Brand.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const LINKS = [
  { href: '#overview', icon: LayoutDashboard, label: 'Overview' },
  { href: '#activity', icon: ChartSpline, label: 'Spending pace' },
  { href: '#expenses', icon: ReceiptText, label: 'Expenses' },
  { href: '#add-expense', icon: CirclePlus, label: 'Add expense' },
];

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

function NavLinks({ current, onPick }) {
  return (
    <nav className="grid gap-1" aria-label="Dashboard sections">
      {LINKS.map(({ href, icon: Icon, label }) => (
        <a
          key={href}
          href={href}
          onClick={() => onPick(href)}
          aria-current={current === href ? 'location' : undefined}
          className={cn(
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground',
            current === href && 'bg-primary/12 text-foreground shadow-[inset_3px_0_0_var(--primary)]'
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </a>
      ))}
    </nav>
  );
}

function AccountMenu({ compact = false }) {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex items-center gap-3 rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
            compact ? 'p-0.5' : 'w-full border bg-card/70 p-2.5 hover:bg-card'
          )}
          aria-label={`Account menu for ${user.name}`}
        >
          <span className="bg-brand grid size-9 shrink-0 place-items-center rounded-full font-display text-xs font-bold text-white">
            {initials(user.name)}
          </span>
          {!compact && (
            <span className="grid min-w-0">
              <span className="truncate text-sm font-bold">{user.name}</span>
              <span className="truncate text-xs text-faint">{user.email}</span>
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={compact ? 'end' : 'start'} side={compact ? 'bottom' : 'top'} className="w-56">
        <DropdownMenuLabel className="grid">
          <span className="truncate">{user.name}</span>
          <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={logout} variant="destructive">
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Navigation for the dashboard: a fixed sidebar on wide screens, and a top bar with a
 * slide-out menu on narrow ones. The links jump to sections of the single dashboard page.
 */
export default function Sidebar() {
  const [current, setCurrent] = useState(LINKS[0].href);
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-8 border-r bg-[#090d1a]/80 px-4 py-6 backdrop-blur-xl lg:flex">
        <Brand className="px-2" />
        <NavLinks current={current} onPick={setCurrent} />
        <div className="mt-auto">
          <AccountMenu />
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 bg-[#090d1a] p-4">
            <SheetHeader className="px-1">
              <SheetTitle asChild>
                <div>
                  <Brand />
                </div>
              </SheetTitle>
              <SheetDescription className="sr-only">Jump to a section of the dashboard</SheetDescription>
            </SheetHeader>
            <NavLinks
              current={current}
              onPick={(href) => {
                setCurrent(href);
                setOpen(false);
              }}
            />
          </SheetContent>
        </Sheet>
        <Brand />
        <div className="ml-auto">
          <AccountMenu compact />
        </div>
      </header>
    </>
  );
}
