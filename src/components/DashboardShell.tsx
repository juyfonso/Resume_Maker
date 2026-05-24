"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";
import { 
  FileText, 
  KanbanSquare, 
  GraduationCap, 
  Sun, 
  Moon, 
  Menu, 
  X,
  Briefcase
} from "lucide-react";

interface DashboardShellProps {
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({ children }) => {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { name: "My Resumes", href: "/dashboard", icon: FileText },
    { name: "Application Tracker", href: "/tracker", icon: KanbanSquare },
    { name: "Interview Coach", href: "/coach", icon: GraduationCap },
  ];

  const isActive = (href: string) => {
    if (href === "/dashboard" && pathname === "/dashboard") return true;
    if (href !== "/dashboard" && pathname.startsWith(href)) return true;
    return false;
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-border md:bg-card">
        {/* LOGO */}
        <div className="flex h-16 items-center px-6 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold tracking-tight text-lg">
            <Briefcase className="h-5 w-5 text-foreground" />
            <span>ATS Resume Suite</span>
          </Link>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-1 px-4 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-secondary text-primary font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* FOOTER & THEME TOGGLE */}
        <div className="p-4 border-t border-border bg-card">
          <button
            onClick={toggleTheme}
            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
          >
            <span className="flex items-center gap-3">
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              {theme === "light" ? "Dark Mode" : "Light Mode"}
            </span>
            <span className="text-xs uppercase tracking-wider text-muted-foreground/60 px-1 py-0.5 rounded border border-border">
              {theme}
            </span>
          </button>
        </div>
      </aside>

      {/* MOBILE SHELL */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* MOBILE TOPBAR */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold tracking-tight">
            <Briefcase className="h-5 w-5 text-foreground" />
            <span>ATS Suite</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Toggle Theme"
            >
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 md:p-8 bg-background">
          {children}
        </main>
      </div>

      {/* MOBILE NAV OVERLAY */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-sm" 
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Menu Drawer */}
          <div className="relative flex w-full max-w-xs flex-col bg-card py-4 border-r border-border shadow-xl">
            <div className="flex items-center justify-between px-6 pb-4 border-b border-border">
              <span className="flex items-center gap-2 font-bold tracking-tight">
                <Briefcase className="h-5 w-5" />
                <span>ATS Resume Suite</span>
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <nav className="flex-1 space-y-1 px-4 py-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? "bg-secondary text-primary font-semibold"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            
            <div className="p-4 border-t border-border bg-card">
              <button
                onClick={() => {
                  toggleTheme();
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
              >
                <span className="flex items-center gap-3">
                  {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  {theme === "light" ? "Dark Mode" : "Light Mode"}
                </span>
                <span className="text-xs uppercase tracking-wider text-muted-foreground/60 px-1.5 py-0.5 rounded border border-border">
                  {theme}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
