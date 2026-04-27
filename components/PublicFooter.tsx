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
    <footer className="public-footer">
      <div className="public-container">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
          <div className="md:col-span-5">
            <h3 className="public-footer-headline">{brand}</h3>
            {description && (
              <p className="public-body--small max-w-sm whitespace-pre-line">
                {description}
              </p>
            )}
          </div>

          <div className="md:col-span-3">
            <h4 className="public-footer-section-label">Entdecken</h4>
            <ul className="space-y-3">
              <li><a href="#erlebnis" className="public-link public-body--small">Über das Chalet</a></li>
              <li><a href="#galerie" className="public-link public-body--small">Galerie</a></li>
              <li><a href="#komfort" className="public-link public-body--small">Komfort</a></li>
              <li><a href="#bewertungen" className="public-link public-body--small">Bewertungen</a></li>
              <li>
                <a href={s.headerCtaLink || "#buchung"} className="public-link public-body--small">
                  {s.headerCtaLabel || "Buchen"}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="public-footer-section-label">Kontakt</h4>
            <ul className="space-y-3">
              {addressLine && (
                <li className="public-link public-body--small">{addressLine}</li>
              )}
              {s.contactPhone && (
                <li>
                  <a
                    href={`tel:${s.contactPhone.replace(/\s/g, "")}`}
                    className="public-link public-body--small"
                  >
                    {s.contactPhone}
                  </a>
                </li>
              )}
              {s.contactEmail && (
                <li>
                  <a
                    href={`mailto:${s.contactEmail}`}
                    className="public-link public-body--small"
                  >
                    {s.contactEmail}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="public-footer-bar flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="public-meta--xs" style={{ letterSpacing: "0.025em" }}>{copyright}</p>
          <div className="flex gap-6">
            <a href="/admin/login" className="public-link-soft public-meta--xs">
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
