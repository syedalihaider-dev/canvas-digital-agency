import Image from "next/image";
import { COMPANY, OFFICES } from "@/lib/constants";
import { INSIGHTS } from "@/data/insights";
import { formatDate } from "@/lib/utils";
import OfficeClock from "./OfficeClock";
import CredentialsMotion from "./CredentialsMotion";
import styles from "./Credentials.module.css";

/**
 * Scene 09 — Credentials.
 * Social proof, honestly. The live site publishes no testimonials, ratings or
 * client logos, so credibility comes from verified facts: the group behind the
 * studio, a footprint across three countries (shown as a live departures board)
 * and its own published thinking. Server-rendered; only the clocks and the
 * choreography hydrate.
 */
export default function Credentials() {
  return (
    <section id="credentials" className={styles.section} data-surface="paper" aria-labelledby="credentials-title">
      <CredentialsMotion rootId="credentials" />
      <div className={styles.inner}>
        <div className={styles.lockup}>
          <div className={styles.sticky}>
            <p className="t-label">Scene 09 — Credentials</p>
            <h2 id="credentials-title" className={styles.title}>
              <span data-cred-line="">Backed</span>
              <span data-cred-line="">by the</span>
              <span data-cred-line="" className={styles.group}>
                <em className="t-serif">Lakson</em>
              </span>
              <span data-cred-line="">Group</span>
            </h2>
            <p className={styles.groupCopy} data-cred-fade="">
              {COMPANY.affiliation} Headquartered in New York, with regional and operational offices across the United
              States, the United Kingdom and Pakistan.
            </p>
          </div>
        </div>

        <div className={styles.board}>
          <div className={styles.boardHead}>
            <h3 className="t-label">Offices — local time</h3>
            <span className="t-label" aria-hidden="true">
              {String(OFFICES.length).padStart(2, "0")} cities · 3 countries
            </span>
          </div>
          <ul>
            {OFFICES.map((office, i) => (
              <li key={office.city} className={styles.office} data-cred-row="">
                <span className={`t-label ${styles.code}`}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.city}>{office.city}</span>
                <span className={styles.country}>
                  {office.country}
                  {office.role === "Headquarters" ? <span className={styles.hq}>HQ</span> : null}
                </span>
                <span className={styles.clock}>
                  <OfficeClock timeZone={office.timeZone} />
                </span>
              </li>
            ))}
          </ul>

          <div className={styles.boardHead}>
            <h3 className="t-label">From the journal</h3>
            <a className="t-label" href={COMPANY.blogUrl} target="_blank" rel="noopener noreferrer">
              All articles ↗
            </a>
          </div>
          <ul>
            {INSIGHTS.map((post) => (
              <li key={post.href} data-cred-row="">
                <a className={styles.post} href={post.href} target="_blank" rel="noopener noreferrer">
                  <span className={styles.thumb}>
                    <Image src={post.image} alt="" fill sizes="(max-width: 900px) 30vw, 12vw" className={styles.thumbImg} />
                  </span>
                  <span className={styles.postMeta}>
                    <span className="t-label">
                      {post.category} · {formatDate(post.date)} · {post.author}
                    </span>
                    <span className={styles.postTitle}>{post.title}</span>
                  </span>
                  <span className={styles.arrow} aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
