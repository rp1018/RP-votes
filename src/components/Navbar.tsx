import { Link, useLocation } from 'react-router-dom';
import { BarChart3, CheckSquare, Shield } from 'lucide-react';

interface NavbarProps {
  isOpen?: boolean;
}

export function Navbar({ isOpen = true }: NavbarProps) {
  const { pathname } = useLocation();

  const navItems = [
    { to: '/', label: 'Ideas & Vote', icon: CheckSquare },
    { to: '/results', label: 'Results', icon: BarChart3 },
    { to: '/admin', label: 'Admin', icon: Shield },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#090A0D]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#12151B] text-xs font-semibold tracking-wider text-[#F4F5F7] transition-colors group-hover:border-white/30">
            RP
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-[#F4F5F7]">
              RP Project Vote
            </span>
            <span className="hidden text-[11px] text-[#9BA1AE] sm:block">
              Product Selection Platform
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <div
            className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-[#111318] px-3 py-1 text-xs font-medium text-[#9BA1AE] md:flex"
            title={isOpen ? 'Voting is currently open' : 'Voting is currently closed'}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isOpen ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />
            {isOpen ? 'Voting Open' : 'Voting Closed'}
          </div>

          <nav className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111318] p-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 ${
                    active
                      ? 'bg-white/[0.09] text-[#F4F5F7]'
                      : 'text-[#9BA1AE] hover:bg-white/[0.04] hover:text-[#F4F5F7]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
