'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '~' },
  { href: '/portfolio', label: 'Portfolio', icon: '$' },
  { href: '/send', label: 'Send', icon: '>' },
  { href: '/receive', label: 'Receive', icon: '<' },
  { href: '/withdraw', label: 'Withdraw', icon: '^' },
  { href: '/transactions', label: 'History', icon: '#' },
  { href: '/admin', label: 'Admin', icon: '*' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-4 flex flex-col">
      <div className="mb-8">
        <h1 className="text-xl font-bold">Bank Crypto</h1>
        <p className="text-gray-400 text-xs mt-1">Powered by Tatum</p>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span className="w-5 text-center font-mono">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-gray-700">
        <Link
          href="/onboard"
          className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
        >
          + Onboard Customer
        </Link>
      </div>
    </aside>
  );
}
