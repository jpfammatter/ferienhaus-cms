export function PublicFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="w-full bg-slate-50 border-t border-slate-200/60 pt-16 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Brand & Description */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Chalet Silberdistel</h3>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              Heimelige und preiswerte Unterkunft an zentraler Lage in der Aletsch Arena. Ski in/Ski out und Panoramasicht auf die Walliser 4000er.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Startseite</a>
              </li>
              <li>
                <a href="#buchung" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Buchen</a>
              </li>
              <li>
                <a href="https://www.aletscharena.ch/" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Aletsch Arena</a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Kontakt</h3>
            <ul className="space-y-2">
              <li className="text-sm text-slate-500">
                <span className="block font-medium text-slate-700">Adresse</span>
                3992 Bettmeralp, Schweiz
              </li>
              <li className="text-sm text-slate-500 pt-2">
                <span className="block font-medium text-slate-700">Telefon</span>
                <a href="tel:+41787592845" className="hover:text-indigo-600 transition-colors">+41 78 759 28 45</a>
              </li>
              <li className="text-sm text-slate-500 pt-2">
                <span className="block font-medium text-slate-700">E-Mail</span>
                <a href="mailto:edith70@gmx.ch" className="hover:text-indigo-600 transition-colors">edith70@gmx.ch</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-400">
            &copy; {currentYear} Chalet Silberdistel. Alle Rechte vorbehalten.
          </p>
          <div className="flex gap-4">
            <a href="/admin/login" className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
              Admin Login
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
