import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useCart } from "../cart";
import { CATEGORY_LINKS } from "../lib";
import { INFO_PAGES } from "../pages/infoContent";
import { CartPanel } from "./CartPanel";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from "./Icons";
import { useDialog } from "./useDialog";

function DemoBar() {
  return (
    <p className="bg-charcoal px-4 py-2 text-center text-xs text-canvas">
      Demo store. Nothing ships. Pay with test card 4242 4242 4242 4242. Use a made-up US address, never a real card.
    </p>
  );
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  `py-2 underline-offset-[6px] hover:underline ${isActive ? "underline" : ""}`;

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useDialog<HTMLDivElement>(open, onClose);
  if (!open) return null;
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label="Menu" className="animate-fade fixed inset-0 z-50 flex flex-col bg-canvas md:hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-4">
        <span className="text-xl font-medium tracking-tight">Plainfold</span>
        <button type="button" onClick={onClose} className="-m-2 p-2" aria-label="Close menu">
          <CloseIcon />
        </button>
      </div>
      <nav aria-label="Main" className="flex flex-col px-4 py-4 text-2xl">
        {CATEGORY_LINKS.map((c) => (
          <NavLink key={c.slug} to={`/shop/${c.slug}`} onClick={onClose} className="border-b border-line py-4">
            {c.name}
          </NavLink>
        ))}
        <NavLink to="/search" onClick={onClose} className="border-b border-line py-4">
          Search
        </NavLink>
      </nav>
    </div>
  );
}

function Header() {
  const cart = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="border-b border-line">
      <div className="mx-auto grid max-w-page grid-cols-[1fr_auto_1fr] items-center px-4 py-4 md:flex md:gap-10 md:px-8">
        <button type="button" className="-m-2 justify-self-start p-2 md:hidden" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
          <MenuIcon />
        </button>
        <Link to="/" className="text-xl font-medium tracking-tight md:text-2xl">
          Plainfold
        </Link>
        <nav aria-label="Main" className="hidden gap-7 md:flex">
          {CATEGORY_LINKS.map((c) => (
            <NavLink key={c.slug} to={`/shop/${c.slug}`} className={navClass}>
              {c.name}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center justify-self-end gap-3 md:ml-auto md:gap-4">
          <Link to="/search" className="p-2" aria-label="Search">
            <SearchIcon />
          </Link>
          <button type="button" onClick={cart.openPanel} className="relative p-2" aria-label={`Cart, ${cart.count} ${cart.count === 1 ? "item" : "items"}`}>
            <BagIcon />
            {cart.count > 0 && (
              <span className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-charcoal px-1 text-xs leading-none text-canvas" aria-hidden>
                {cart.count}
              </span>
            )}
          </button>
        </div>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-24 bg-linen">
      <div className="mx-auto grid max-w-page gap-10 px-4 py-12 md:grid-cols-3 md:px-8">
        <div>
          <p className="text-xl font-medium tracking-tight">Plainfold</p>
          <p className="mt-2 max-w-xs text-taupe">Fewer, better basics. A demo store: nothing here is for sale.</p>
        </div>
        <nav aria-label="Shop">
          <p className="font-medium">Shop</p>
          <ul className="mt-3 space-y-2">
            {CATEGORY_LINKS.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop/${c.slug}`} className="text-taupe hover:text-charcoal hover:underline hover:underline-offset-4">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Information">
          <p className="font-medium">Help</p>
          <ul className="mt-3 space-y-2">
            {INFO_PAGES.map((p) => (
              <li key={p.slug}>
                <Link to={`/info/${p.slug}`} className="text-taupe hover:text-charcoal hover:underline hover:underline-offset-4">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-page px-4 py-5 text-sm text-taupe md:px-8">Powered By Bilal Developer</p>
      </div>
    </footer>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-canvas focus:px-4 focus:py-2">
        Skip to content
      </a>
      <DemoBar />
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
      <CartPanel />
    </div>
  );
}
