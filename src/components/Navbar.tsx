"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { isInstructor, isAdmin } from "@/lib/auth-utils";

export default function Navbar() {
  const { data: session } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-elegant rounded-lg flex items-center justify-center">
              <span className="text-xl font-serif font-bold text-primary-600">A</span>
            </div>
            <span className="text-xl font-serif font-bold text-pearl-900 hidden sm:inline">
              Aesthetic Academy
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/courses" className="text-pearl-700 hover:text-primary-600 transition-colors">
              Formations
            </Link>

            {session ? (
              <>
                <Link href="/dashboard" className="text-pearl-700 hover:text-primary-600 transition-colors">
                  Tableau de bord
                </Link>

                {isInstructor(session.user) && (
                  <Link href="/instructor" className="text-pearl-700 hover:text-primary-600 transition-colors">
                    Espace Formateur
                  </Link>
                )}

                {isAdmin(session.user) && (
                  <Link href="/admin" className="text-pearl-700 hover:text-primary-600 transition-colors">
                    Admin
                  </Link>
                )}

                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-200 rounded-full flex items-center justify-center">
                      {session.user.image ? (
                        <img
                          src={session.user.image}
                          alt={session.user.name || "User"}
                          className="w-8 h-8 rounded-full"
                        />
                      ) : (
                        <span className="text-sm font-medium text-primary-700">
                          {session.user.name?.charAt(0) || session.user.email?.charAt(0)}
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-pearl-700">{session.user.name}</span>
                  </div>

                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="text-sm text-pearl-600 hover:text-bordeaux-600 transition-colors"
                  >
                    Déconnexion
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/signin" className="text-pearl-700 hover:text-primary-600 transition-colors">
                  Connexion
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm px-4 py-2">
                  S'inscrire
                </Link>
              </>
            )}

            <LanguageSwitcher />
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-pearl-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-champagne-200">
            <div className="flex flex-col space-y-3">
              <Link href="/courses" className="text-pearl-700 hover:text-primary-600 px-2 py-1">
                Formations
              </Link>

              {session ? (
                <>
                  <Link href="/dashboard" className="text-pearl-700 hover:text-primary-600 px-2 py-1">
                    Tableau de bord
                  </Link>

                  {isInstructor(session.user) && (
                    <Link href="/instructor" className="text-pearl-700 hover:text-primary-600 px-2 py-1">
                      Espace Formateur
                    </Link>
                  )}

                  {isAdmin(session.user) && (
                    <Link href="/admin" className="text-pearl-700 hover:text-primary-600 px-2 py-1">
                      Admin
                    </Link>
                  )}

                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="text-left text-pearl-600 hover:text-bordeaux-600 px-2 py-1"
                  >
                    Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Link href="/auth/signin" className="text-pearl-700 hover:text-primary-600 px-2 py-1">
                    Connexion
                  </Link>
                  <Link href="/auth/register" className="btn-primary text-sm text-center py-2">
                    S'inscrire
                  </Link>
                </>
              )}

              <div className="px-2 py-1">
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
