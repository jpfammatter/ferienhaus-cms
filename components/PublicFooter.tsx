import { getSettings } from "@/lib/settings"

export async function PublicFooter() {
  const s = await getSettings()
  const currentYear = new Date().getFullYear()
  const brand = s.siteName || "Ferienhaus"
  const description = s.footerDescription
  const addressLine = [s.ownerStreet, [s.ownerZip, s.ownerCity].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ")
  const copyright = s.footerCopyright || `© ${currentYear} ${brand}. Alle Rechte vorbehalten.`

  return (
    <footer className="w-full bg-slate-50 border-t border-slate-200/60 pt-16 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-900">{brand}</h3>
            {description && (
              <p className="text-sm text-slate-500 leading-relaxed max-w-xs whitespace-pre-line">
                {description}
              </p>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Startseite</a>
              </li>
              <li>
                <a href={s.headerCtaLink || "#buchung"} className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">
                  {s.headerCtaLabel || "Buchen"}
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Kontakt</h3>
            <ul className="space-y-2">
              {addressLine && (
                <li className="text-sm text-slate-500">
                  <span className="block font-medium text-slate-700">Adresse</span>
                  {addressLine}
                </li>
              )}
              {s.contactPhone && (
                <li className="text-sm text-slate-500 pt-2">
                  <span className="block font-medium text-slate-700">Telefon</span>
                  <a href={`tel:${s.contactPhone.replace(/\s/g, "")}`} className="hover:text-indigo-600 transition-colors">
                    {s.contactPhone}
                  </a>
                </li>
              )}
              {s.contactEmail && (
                <li className="text-sm text-slate-500 pt-2">
                  <span className="block font-medium text-slate-700">E-Mail</span>
                  <a href={`mailto:${s.contactEmail}`} className="hover:text-indigo-600 transition-colors">
                    {s.contactEmail}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-400">{copyright}</p>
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
