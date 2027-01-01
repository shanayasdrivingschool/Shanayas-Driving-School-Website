import ContextualNavigation from "@/components/navigation/ContextualNavigation";
import ContactSection from "@/components/ContactSection";
import BranchOffices from "@/components/BranchOffices";
import { Facebook, Instagram, Linkedin, Twitter, Youtube, type LucideIcon } from "lucide-react";
import { NavigationLink as Link } from "@/components/navigation/NavigationLink";
import { footerGroups } from "@/data/navigation";
import BrandWaveDivider from "@/components/BrandWaveDivider";



const WhatsAppIcon = ({ size = 14 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

type OptionalSocialLink = {
  href: string;
  label: string;
  Icon: LucideIcon;
};

const optionalSocialLinks = [
  {
    href: import.meta.env.VITE_X_PROFILE_URL?.trim(),
    label: "X",
    Icon: Twitter,
  },
  {
    href: import.meta.env.VITE_LINKEDIN_PROFILE_URL?.trim(),
    label: "LinkedIn",
    Icon: Linkedin,
  },
  {
    href: import.meta.env.VITE_YOUTUBE_CHANNEL_URL?.trim(),
    label: "YouTube",
    Icon: Youtube,
  },
].filter((link): link is OptionalSocialLink => Boolean(link.href));

const SiteFooter = ({ showLeadForm = true }: { showLeadForm?: boolean }) => (
  <>
  <ContextualNavigation />
  {showLeadForm && <ContactSection />}
  <footer id="contact" className="relative overflow-hidden bg-[#1d52a1] pb-10 pt-[132px] sm:pt-[168px] lg:pt-[208px]">
    <BrandWaveDivider className="absolute inset-x-0 top-0 z-[8] h-[132px] sm:h-[168px] lg:h-[208px]" flipY />
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] opacity-[0.18]"
      style={{
        backgroundImage: "url('/Misc/Doodle-pattern-white.webp')",
        backgroundRepeat: "repeat",
        backgroundSize: "260px 260px",
        backgroundPosition: "center top",
      }}
    />
    <div className="relative z-[2] mx-auto max-w-7xl space-y-10 px-4 text-white sm:px-6">
      <div className="mx-auto flex max-w-[320px] flex-col items-center text-center md:mx-0 md:items-start md:text-left">
        <Link to="/" className="inline-block w-[138px] md:w-[164px]" aria-label="Go to home page">
          <img
            src="/logos/Driving School Logo Vertical - white.png"
            alt="Shanaya's Driving School"
            loading="lazy"
            decoding="async"
            className="w-full"
          />
        </Link>
        <p className="mt-6 text-sm font-semibold text-white/90">
          Driving lessons in Langford, Victoria, and surrounding Greater Victoria communities.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
          <a
            href="https://www.facebook.com/drivingschoolvictoria"
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook"
            className="grid h-10 w-10 place-items-center rounded-full bg-black text-white transition-colors hover:bg-neutral-800"
          >
            <Facebook size={16} />
          </a>
          <a
            href="https://www.instagram.com/drivingschoolvictoria"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="grid h-10 w-10 place-items-center rounded-full bg-black text-white transition-colors hover:bg-neutral-800"
          >
            <Instagram size={16} />
          </a>
          <a
            href="https://wa.me/12505423673"
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            className="grid h-10 w-10 place-items-center rounded-full bg-black text-white transition-colors hover:bg-neutral-800"
          >
            <WhatsAppIcon size={16} />
          </a>
          {optionalSocialLinks.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="grid h-10 w-10 place-items-center rounded-full bg-black text-white transition-colors hover:bg-neutral-800"
            >
              <Icon size={16} />
            </a>
          ))}
        </div>
      </div>

      <nav aria-label="Footer navigation" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
        {footerGroups.map(group => <div key={group.label}><h2 className="mb-4 text-base font-bold uppercase text-white">{group.label}</h2><ul className="space-y-1">{group.children?.map(item => <li key={item.href}><Link placement="footer" to={item.href!} className="inline-flex min-h-11 items-center text-sm font-semibold text-white/90 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{item.label}</Link></li>)}</ul></div>)}
      </nav>

      <BranchOffices />
    </div>
    <p className="relative z-[2] mt-12 text-center text-xs font-semibold text-white/60">
      Copyright (c) 2026 Shanaya's Driving School. All rights reserved.
    </p>
  </footer>
  </>
);

export default SiteFooter;
