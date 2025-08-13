"use client"

import Link from "next/link"
import { useTheme } from "next-themes"
import { Moon, Sun, Languages, Menu, X, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/providers/language-provider"
import { useAuth } from "@/components/providers/auth-provider"
import { useState } from "react"

export function Navbar() {
  const { theme, setTheme } = useTheme()
  const { language, setLanguage, t } = useLanguage()
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <nav className="border-b border-gray-200/50 dark:border-gray-800/50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-gray-950/60 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              RAG Chatbot
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Link href="/dashboard"><p className="text-sm text-gray-600 dark:text-gray-400">Hello! {user.user_data.email}</p></Link>
                <Button
                  variant="ghost"
                  onClick={logout}
                  className="hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                >
                  {t("nav.signOut")}
                </Button>
              </>
            ) : (
              <>
                <Link href="/auth/signin">
                  <Button variant="ghost" className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                    {t("nav.signIn")}
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300">
                    {t("nav.signUp")}
                  </Button>
                </Link>
              </>
            )}

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>

            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLanguage(language === "en" ? "ar" : "en")}
              className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <Languages className="h-5 w-5" />
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden hover:bg-gray-100 dark:hover:bg-gray-800"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2 border-t border-gray-200 dark:border-gray-800">
            {user ? (
              <>
                <Link href="/dashboard" className="block">
                  <Button variant="ghost" className="w-full justify-start hover:bg-blue-50 dark:hover:bg-blue-950">
                    {t("nav.dashboard")}
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  className="w-full justify-start hover:bg-red-50 dark:hover:bg-red-950"
                  onClick={logout}
                >
                  {t("nav.signOut")}
                </Button>
              </>
            ) : (
              <>
                <Link href="/auth/signin" className="block">
                  <Button variant="ghost" className="w-full justify-start hover:bg-gray-50 dark:hover:bg-gray-900">
                    {t("nav.signIn")}
                  </Button>
                </Link>
                <Link href="/auth/signup" className="block">
                  <Button className="w-full justify-start bg-gradient-to-r from-blue-600 to-indigo-600">
                    {t("nav.signUp")}
                  </Button>
                </Link>
              </>
            )}

            <div className="flex space-x-2 pt-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLanguage(language === "en" ? "ar" : "en")}
                className="hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Languages className="h-5 w-5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
