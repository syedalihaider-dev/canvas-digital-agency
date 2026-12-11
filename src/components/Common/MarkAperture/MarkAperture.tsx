import { useId, type Ref } from "react";
import { MARK, MARK_PIECES, SILHOUETTE_PATH } from "@/lib/mark";
import { cx } from "@/lib/utils";
import styles from "./MarkAperture.module.css";

type Props = {
  className?: string;
  /**
   * window  — the mat is cut out in the mark's silhouette and the C / D pieces
   *           are drawn over the opening (you look *between* the brackets).
   * stencil — the mat is cut out in the shape of the pieces themselves
   *           (you look *through* the strokes of the logo).
   * pieces  — just the coloured pieces, no mat.
   */
  mode?: "window" | "stencil" | "pieces";
  ref?: Ref<SVGSVGElement>;
};

const FAR = "M-40000,-40000H40000V40000H-40000Z";

/**
 * The Canvas Digital mark as a camera aperture: a full-bleed SVG laid over a
 * scene so the scene is seen through the brand. Purely presentational —
 * sections animate it by moving its viewBox (lib/mark apertureDolly) and the
 * [data-mark] / [data-piece] groups.
 */
export default function MarkAperture({ className, mode = "window", ref }: Props) {
  // useId output can contain characters that break url(#…) references.
  const maskId = `mark-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const pad = 40;

  const pieces = (
    <>
      <g data-mark="c" className={styles.c}>
        {MARK_PIECES.c.map((d) => (
          <path key={d} d={d} data-piece="" />
        ))}
      </g>
      <g data-mark="d" className={styles.d}>
        {MARK_PIECES.d.map((d) => (
          <path key={d} d={d} data-piece="" />
        ))}
      </g>
    </>
  );

  return (
    <svg
      ref={ref}
      className={cx(styles.svg, className)}
      viewBox={`${MARK.x - pad} ${MARK.y - pad} ${MARK.w + pad * 2} ${MARK.h + pad * 2}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      {mode === "window" && (
        <>
          <path className={styles.mat} data-mat="" fillRule="evenodd" d={`${FAR}${SILHOUETTE_PATH}`} />
          {pieces}
        </>
      )}
      {mode === "stencil" && (
        <>
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="-40000" y="-40000" width="80000" height="80000">
              <path d={FAR} fill="#fff" />
              <g fill="#000">
                {[...MARK_PIECES.c, ...MARK_PIECES.d].map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
            </mask>
          </defs>
          <path className={styles.mat} data-mat="" d={FAR} mask={`url(#${maskId})`} />
        </>
      )}
      {mode === "pieces" && pieces}
    </svg>
  );
}
