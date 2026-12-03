"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, Briefcase, ExternalLink, Image as ImageIcon, LayoutDashboard, LogOut, Mail, Menu, Settings, ShoppingBag, X } from "lucide-react";
import { logout } from "@/app/admin/actions/auth";
import { ToastProvider } from "./Toast";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/admin/journal", label: "Journal", icon: BookOpen },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children, email, unread }: { children: React.ReactNode; email: string; unread: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <Link href="/admin" className="px-3 font-serif text-2xl font-semibold text-cream">JEZKA <span className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-caramel">Admin</span></Link>
      <ul className="mt-8 space-y-1">
        {NAV.map((n) => (
          <li key={n.href}>
            <Link href={n.href} aria-current={active(n.href) ? "page" : undefined} className={cn("flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm transition-colors", active(n.href) ? "bg-cream/12 text-cream" : "text-cream/70 hover:bg-cream/5 hover:text-cream")}>
              <n.icon className="h-[18px] w-[18px]" aria-hidden />
              <span className="flex-1">{n.label}</span>
              {n.href === "/admin/messages" && unread > 0 && <span className="rounded-full bg-caramel px-2 py-0.5 text-[11px] font-semibold text-espresso">{unread}<span className="sr-only"> unread</span></span>}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-auto space-y-1 border-t border-cream/10 pt-4">
        <a href="/" target="_blank" rel="noopener" className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm text-cream/70 hover:bg-cream/5 hover:text-cream">
          <ExternalLink className="h-[18px] w-[18px]" aria-hidden /> View website
        </a>
        <form action={logout}>
          <button type="submit" className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-cream/70 hover:bg-cream/5 hover:text-cream">
            <LogOut className="h-[18px] w-[18px]" aria-hidden /> Logout
          </button>
        </form>
        <p className="truncate px-3 pt-2 text-[11px] text-cream/40">{email}</p>
      </div>
    </nav>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-cream lg:pl-64">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-espresso px-4 py-6 lg:block">{nav}</aside>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-cream/95 px-4 backdrop-blur lg:hidden">
          <Link href="/admin" className="font-serif text-xl font-semibold text-espresso">JEZKA <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-mocha">Admin</span></Link>
          <button type="button" aria-expanded={open} aria-controls="admin-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-beige">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button type="button" aria-label="Close menu" className="absolute inset-0 bg-espresso/40" onClick={() => setOpen(false)} />
            <aside id="admin-nav" className="absolute inset-y-0 left-0 w-72 bg-espresso px-4 py-6">{nav}</aside>
          </div>
        )}
        <main id="main" className="mx-auto max-w-[1200px] px-4 py-6 md:px-8 md:py-10">{children}</main>
      </div>
    </ToastProvider>
  );
}

export function PageTitle({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[clamp(1.75rem,1.4rem+1vw,2.25rem)] leading-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
