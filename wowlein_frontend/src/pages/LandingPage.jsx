import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import LanguageSwitcher from "../components/LanguageSwitcher";
import LanguageSelector from "../components/LanguageSelector";

export default function LandingPage() {
  const { t } = useTranslation();

  return (
    <main className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex items-center justify-between rounded-full border border-white/10 bg-slate-900/50 px-4 py-2 backdrop-blur-xl">
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">{t("appName")}</p>
          <LanguageSwitcher />
          <Link to="/ask" className="rounded-full bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-200">
            {t("askQuestion")}
          </Link>
        </div>

        <LanguageSelector />
      </div>
    </main>
  );
}
