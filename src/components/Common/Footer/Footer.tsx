import Logo from "@/components/Common/Logo/Logo";
import { MAIN_NAV, SECONDARY_NAV } from "@/data/navigation";
import { SERVICES } from "@/data/services";
import { COMPANY, COPYRIGHT_YEAR, OFFICES, SITE, SOCIAL_LINKS } from "@/lib/constants";
import styles from "./Footer.module.css";

function externalProps(href: string) {
  return href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

/** Server-rendered footer — no client JavaScript. */
export default function Footer() {
  return (
    <footer className={styles.footer} data-surface="ink">
      <div className={styles.inner}>
        <div className={styles.top}>
          <p className={styles.kicker}>
            Rule with us<span className="t-serif">, get in touch.</span>
          </p>
          <a className={styles.email} href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>
        </div>

        <div className={styles.columns}>
          <nav aria-label="Footer">
            <h2 className="t-label">Navigate</h2>
            <ul>
              {MAIN_NAV.map((item) => (
                <li key={item.label}>
                  <a href={item.href} {...externalProps(item.href)}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Services" className={styles.services}>
            <h2 className="t-label">What we do</h2>
            <ul>
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <a href={`/#service-${service.slug}`}>{service.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="t-label">Offices</h2>
            <ul>
              {OFFICES.map((office) => (
                <li key={office.city}>
                  <span>{office.city}</span>
                  <span className={styles.muted}> {office.country}</span>
                  {office.role === "Headquarters" ? <span className={styles.hq}>HQ</span> : null}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="t-label">Company</h2>
            <p className={styles.affiliation}>{COMPANY.affiliation}</p>
            <ul>
              {[...SECONDARY_NAV, ...SOCIAL_LINKS].map((item) => (
                <li key={item.label}>
                  <a href={item.href} {...externalProps(item.href)}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <a href="#top" className={styles.logo} aria-label="Back to top">
            <Logo />
          </a>
          <div className={styles.sign}>
            <p className={`t-serif ${styles.tagline}`}>{SITE.tagline}.</p>
            <p className={`t-label ${styles.copy}`}>
              ©{COPYRIGHT_YEAR} {SITE.name}. All rights reserved.
            </p>
            <a href="#top" className={`t-label ${styles.toTop}`}>
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
