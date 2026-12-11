import styles from "./Logo.module.css";
import { cx } from "@/lib/utils";

type LogoProps = {
  /** "full" = monogram + CANVAS + DIGITAL band; "mark" = CD monogram only. */
  variant?: "full" | "mark";
  className?: string;
  title?: string;
};

/**
 * The official Canvas Digital logo, redrawn inline from /public/logo/logo.svg
 * so its parts can be re-coloured per surface (via CSS variables) and
 * choreographed individually (via data-logo attributes).
 *
 * --logo-fg      white letterforms (CANVAS, the D)
 * --logo-accent  signal yellow (the C, the band)
 * --logo-knock   letters knocked out of the band (DIGITAL)
 */
export default function Logo({ variant = "full", className, title = "Canvas Digital" }: LogoProps) {
  if (variant === "mark") {
    return (
      <svg className={cx(styles.logo, className)} viewBox="140 0 282 240" role="img" aria-label={title}>
        <g data-logo="mark-c" className={styles.accent}>
          <polygon points="149.8,128.1 149.8,168.7 266.2,168.7 240.9,128.1" />
          <rect x="149.5" y="11.8" width="41.9" height="150.1" />
          <polygon points="149.8,6 149.8,45.4 297.3,45.4 312.8,6" />
        </g>
        <g data-logo="mark-d" className={styles.fg}>
          <path d="M281.2,232.7h-47.6l1-121.1l46.6,30.5V232.7z" />
          <polygon points="409.5,102 409.5,58.1 258.1,58.1 310.8,102" />
          <path d="M233.7,187.1v47.1h175.8v-47.1H233.7z" />
          <rect x="364.5" y="58.6" width="45.3" height="175.9" />
        </g>
      </svg>
    );
  }

  return (
    <svg className={cx(styles.logo, className)} viewBox="40 0 442 244" role="img" aria-label={title}>
      <g data-logo="mark-c" className={styles.accent}>
        <polygon points="357.5,57.8 357.5,76.1 409.8,76.1 398.4,57.8" />
        <rect x="357.3" y="5.6" width="18.8" height="67.5" />
        <polygon points="357.5,3 357.5,20.7 423.8,20.7 430.8,3" />
      </g>
      <g data-logo="mark-d" className={styles.fg}>
        <path d="M416.5,104.9h-21.4l0.4-54.5l21,13.7V104.9z" />
        <polygon points="474.2,46.1 474.2,26.4 406.2,26.4 429.9,46.1" />
        <path d="M395.2,84.4v21.2h79.1V84.4H395.2z" />
        <rect x="454" y="26.6" width="20.4" height="79.1" />
      </g>
      <g data-logo="word-canvas" className={styles.fg}>
        <g data-logo-letter="">
          <rect x="44" y="97.3" width="14.4" height="51.7" />
          <path d="M44.1,95.3v13.6h50.7l5.4-13.6H44.1z M44.1,137.3v14h48.1l-16.7-14H44.1z" />
        </g>
        <polyline data-logo-letter="" points="152.9,151.3 135.9,95.2 113.2,95.2 96.4,151.3 111.9,151.3 124.7,106.4 124.8,106.4 131.8,130.7 131.7,130.7" />
        <path data-logo-letter="" d="M171.5,151.3h-14.9v-56h25.3l16.1,43h0.6l-0.9-25.1l14.9-17.9v56h-25.5l-15.8-43h-0.6L171.5,151.3z" />
        <path data-logo-letter="" d="M253.3,106.9l18.1-11.6l-16.4,56h-23.3l-15.8-56h15.2l12.1,43.2h0.4L253.3,106.9z" />
        <polyline data-logo-letter="" points="259.6,151.3 276.7,95.2 299.4,95.2 316.2,151.3 300.6,151.3 287.9,106.4 287.7,106.4 280.8,130.7 280.8,130.7" />
        <path data-logo-letter="" d="M331.1,109.3v0.6l43,15.8v25.5h-56l17.9-14.9l25.1,0.9v-0.6l-43-16.1V95.3h56v14.9L331.1,109.3z" />
      </g>
      <rect data-logo="band" className={styles.accent} x="107.5" y="159.3" width="370.5" height="80.8" />
      <g data-logo="word-digital" className={styles.knock}>
        <path d="M136,232.4h-17.8v-42.3l17.8-11V232.4z" />
        <path d="M183.9,232.9V217h-59.6l-6.3,15.9H183.9z M183.9,183.5v-16.4h-56.5l19.7,16.4H183.9z" />
        <rect x="167.2" y="169.9" width="16.9" height="60.7" />
        <path d="M208,232.9h-17.8v-55.7l17.8-11V232.9z" />
        <path d="M215.1,167.2v15.6h54.1l6.2-15.6H215.1z M215.1,215.7v16.1h65.1l-19.3-16.1H215.1z" />
        <rect x="215" y="169.5" width="16.6" height="59.7" />
        <rect x="261.3" y="202.3" width="18.8" height="29.3" />
        <path d="M304.2,232.9l-17.8-16.7v-50h17.8V232.9z" />
        <path d="M344.6,232.9l-17.8-18.8v-32.4h-17.1v-15.5h52.8v15.5h-18V232.9z" />
        <polyline points="357,233.2 377.4,166.4 404.4,166.4 424.5,233.2 406,233.2 390.7,179.7 390.5,179.7 382.3,208.7 382.3,208.7" />
        <path d="M444.9,217.4h27.8v15.5h-45.6v-66.6h17.8V217.4z" />
      </g>
    </svg>
  );
}
