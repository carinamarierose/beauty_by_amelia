"use client";
import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="brand" onClick={close}><b>Beauty by</b><i>Amelia</i></Link>
        <button className="burger" aria-label="Meny" onClick={() => setOpen(!open)}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        <nav className={`nav ${open ? "open" : ""}`}>
          <Link href="/priser" onClick={close}>Priser</Link>
          <Link href="/finn-behandling" onClick={close}>Finn behandling</Link>
          <Link href="/galleri" onClick={close}>Galleri</Link>
          <Link href="/om-meg" onClick={close}>Om meg</Link>
          <Link href="/book" className="btn rose" onClick={close}>Book time</Link>
        </nav>
      </div>
    </header>
  );
}
