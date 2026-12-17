import Link from "next/link";
import { Phone } from "lucide-react";
import siteConfig from "@/data/site-config.json";

export function Footer() {
  return (
    <footer className="w-full border-t border-slate-200 bg-white px-4 py-7 text-sm text-slate-600 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-3">
        <div>
          <Link href="/" className="font-bold text-slate-900">{siteConfig.brand.name}</Link>
          <p className="mt-1 text-xs text-slate-500">{siteConfig.brand.locality}</p>
        </div>
        <div>
          <h2 className="font-semibold text-slate-800">জরুরি যোগাযোগ</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs">
            {siteConfig.footer.emergencyContacts.map((contact) => (
              <li key={contact.number}>
                <a href={`tel:${contact.number}`} className="inline-flex items-center gap-1 hover:text-emerald-700">
                  <Phone size={13} /> {contact.label}: {contact.number}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-semibold text-slate-800">আমাদের এলাকা</h2>
          <p className="mt-2 text-xs leading-5 text-slate-500">{siteConfig.footer.areas.join(" · ")}</p>
        </div>
      </div>
      <p className="mx-auto mt-6 max-w-7xl border-t border-slate-100 pt-4 text-center text-xs text-slate-500">{siteConfig.footer.copyright}</p>
    </footer>
  );
}