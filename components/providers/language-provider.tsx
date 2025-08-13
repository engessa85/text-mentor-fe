"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

type Language = "en" | "ar"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const translations = {
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.dashboard": "Dashboard",
    "nav.signIn": "Sign In",
    "nav.signUp": "Sign Up",
    "nav.signOut": "Sign Out",

    // Landing Page
    "landing.title": "AI Document Assistant",
    "landing.subtitle": "Upload your documents and chat with AI using advanced RAG technology",
    "landing.getStarted": "Get Started",
    "landing.learnMore": "Learn More",
    "landing.features.upload": "Upload Documents",
    "landing.features.uploadDesc": "Support for PDF, DOCX, TXT files",
    "landing.features.chat": "AI Chat",
    "landing.features.chatDesc": "Natural language conversations about your documents",
    "landing.features.search": "Smart Search",
    "landing.features.searchDesc": "Find relevant information instantly",

    // Auth
    "auth.signIn": "Sign In",
    "auth.signUp": "Sign Up",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.confirmPassword": "Confirm Password",
    "auth.name": "Full Name",
    "auth.noAccount": "Don't have an account?",
    "auth.hasAccount": "Already have an account?",

    // Dashboard
    "dashboard.welcome": "Welcome to your Dashboard",
    "dashboard.uploadFiles": "Upload Files",
    "dashboard.myFiles": "My Files",
    "dashboard.chat": "Chat",
    "dashboard.noFiles": "No files uploaded yet",
    "dashboard.uploadFirst": "Upload your first document to get started",

    // Chat
    "chat.placeholder": "Ask me anything about your documents...",
    "chat.send": "Send",
    "chat.thinking": "AI is thinking...",

    // Common
    "common.loading": "Loading...",
    "common.error": "Error",
    "common.success": "Success",
    "common.cancel": "Cancel",
    "common.save": "Save",
    "common.delete": "Delete",
  },
  ar: {
    // Navigation
    "nav.home": "الرئيسية",
    "nav.dashboard": "لوحة التحكم",
    "nav.signIn": "تسجيل الدخول",
    "nav.signUp": "إنشاء حساب",
    "nav.signOut": "تسجيل الخروج",

    // Landing Page
    "landing.title": "مساعد المستندات الذكي",
    "landing.subtitle": "ارفع مستنداتك وتحدث مع الذكاء الاصطناعي باستخدام تقنية RAG المتقدمة",
    "landing.getStarted": "ابدأ الآن",
    "landing.learnMore": "اعرف المزيد",
    "landing.features.upload": "رفع المستندات",
    "landing.features.uploadDesc": "دعم لملفات PDF و DOCX و TXT",
    "landing.features.chat": "محادثة ذكية",
    "landing.features.chatDesc": "محادثات طبيعية حول مستنداتك",
    "landing.features.search": "بحث ذكي",
    "landing.features.searchDesc": "اعثر على المعلومات ذات الصلة فوراً",

    // Auth
    "auth.signIn": "تسجيل الدخول",
    "auth.signUp": "إنشاء حساب",
    "auth.email": "البريد الإلكتروني",
    "auth.password": "كلمة المرور",
    "auth.confirmPassword": "تأكيد كلمة المرور",
    "auth.name": "الاسم الكامل",
    "auth.noAccount": "ليس لديك حساب؟",
    "auth.hasAccount": "لديك حساب بالفعل؟",

    // Dashboard
    "dashboard.welcome": "مرحباً بك في لوحة التحكم",
    "dashboard.uploadFiles": "رفع الملفات",
    "dashboard.myFiles": "ملفاتي",
    "dashboard.chat": "المحادثة",
    "dashboard.noFiles": "لم يتم رفع أي ملفات بعد",
    "dashboard.uploadFirst": "ارفع مستندك الأول للبدء",

    // Chat
    "chat.placeholder": "اسألني أي شيء عن مستنداتك...",
    "chat.send": "إرسال",
    "chat.thinking": "الذكاء الاصطناعي يفكر...",

    // Common
    "common.loading": "جاري التحميل...",
    "common.error": "خطأ",
    "common.success": "نجح",
    "common.cancel": "إلغاء",
    "common.save": "حفظ",
    "common.delete": "حذف",
  },
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en")

  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language
    if (savedLanguage && (savedLanguage === "en" || savedLanguage === "ar")) {
      setLanguage(savedLanguage)
    }
  }, [])

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem("language", lang)
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"
  }

  const t = (key: string): string => {
    return translations[language][key as keyof (typeof translations)["en"]] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
