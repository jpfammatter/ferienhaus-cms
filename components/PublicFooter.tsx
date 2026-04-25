import { getSettings } from "@/lib/settings"

export async function PublicFooter() {
  const s = await getSettings()
  const currentYear = new Date().getFullYear()
  const brand = s.headerLogoText || s.siteName || "Ferienhaus"
  const description = s.footerDescription
  const addressLine = [s.ownerStreet, [s.ownerZip, s.ownerCity].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ")
  const copyright = s.footerCopyright || `© ${currentYear} ${brand}.`

  return (
    <footer className="w-full bg-stone-50 border-t border-stone-200/70 pt-20 pb-10">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
          <div className="md:col-span-5">
            <h3
              className="text-2xl text-slate-900 mb-4"
              style={{ fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 500 }}
            >
              {brand}
            </h3>
            {description && (
              <p className="text-sm text-slate-500 leading-relaxed max-w-sm whitespace-pre-line">
                {description}
              </p>
            )}
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[11px] tracking-[0.25em] uppercase text-slate-500 mb-5">
              Entdecken
            </h4>
            <ul className="space-y-3 text-sm">
              <li><a href="#erlebnis" className="text-slate-700 hover:text-slate-950 transition-colors">Über das Chalet</a></li>
              <li><a href="#galerie" className="text-slate-700 hover:text-slate-950 transition-colors">Galerie</a></li>
              <li><a href="#komfort" className="text-slate-700 hover:text-slate-950 transition-colors">Komfort</a></li>
              <li><a href="#bewertungen" className="text-slate-700 hover:text-slate-950 transition-colors">Bewertungen</a></li>
              <li>
                <a
                  href={s.headerCtaLink || "#buchung"}
                  className="text-slate-700 hover:text-slate-950 transition-colors"
                >
                  {s.headerCtaLabel || "Buchen"}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-[11px] tracking-[0.25em] uppercase text-slate-500 mb-5">
              Kontakt
            </h4>
            <ul className="space-y-3 text-sm">
              {addressLine && (
                <li className="text-slate-700">{addressLine}</li>
              )}
              {s.contactPhone && (
                <li>
                  <a
                    href={`tel:${s.contactPhone.replace(/\s/g, "")}`}
                    className="text-slate-700 hover:text-slate-950 transition-colors"
                  >
                    {s.contactPhone}
                  </a>
                </li>
              )}
              {s.contactEmail && (
                <li>
                  <a
                    href={`mailto:${s.contactEmail}`}
                    className="text-slate-700 hover:text-slate-950 transition-colors"
                  >
                    {s.contactEmail}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-stone-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs tracking-wide text-slate-500">{copyright}</p>
          <div className="flex gap-6">
            <a href="/admin/login" className="text-xs text-slate-400 hover:text-slate-700 transition-colors">
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
