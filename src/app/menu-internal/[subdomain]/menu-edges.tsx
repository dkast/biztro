// Safari reads its bar colors from the topmost fixed layer at each edge and can
// keep a drawer's color after it closes, so these strips always own the edges.
// The color comes from the published menu; no quotes in the CSS, React escapes them.
export default function MenuEdges({ pageColor }: { pageColor: string }) {
  return (
    <>
      <meta name="theme-color" content={pageColor} />
      <style>{`
        html,
        body {
          --menu-edge-top: ${pageColor};
          --menu-edge-bottom: ${pageColor};
          background-color: ${pageColor};
        }
        html:has([data-slot=drawer-popup][data-open]) body {
          --menu-edge-top: color-mix(in srgb, ${pageColor}, black 64%);
          --menu-edge-bottom: var(--background);
        }
      `}</style>
      {/* Only 5px show, the least Safari needs to pick up a color. A Home Screen
          app draws under the status bar, so it gets no top strip. */}
      <div
        data-safari-edge
        aria-hidden
        className="pointer-events-none fixed inset-x-0 -top-1.75 z-100000 hidden
          h-3 bg-(--menu-edge-top) supports-[-webkit-touch-callout:none]:block
          [@media(display-mode:standalone)]:hidden"
      />
      <div
        data-safari-edge
        aria-hidden
        className="pointer-events-none fixed inset-x-0 -bottom-1.75 z-100000
          hidden h-3 bg-(--menu-edge-bottom)
          supports-[-webkit-touch-callout:none]:block"
      />
    </>
  )
}
