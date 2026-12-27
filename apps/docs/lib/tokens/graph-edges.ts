import { type Placed, type Ribbon, ribbonPath } from './graph-layout.ts'

/* The ribbons of the token graph, as the hero and a phone both draw them: one
   per reference, from the target up to its reader, rooted by how many
   component tokens the target reaches. This module reads no graph data, so
   importing it pulls no graph.json into the client. */

/** A token as the drawings carry it. */
export interface GraphToken<Path extends string = string> {
  /** Token path. */
  readonly p: Path
  /** Alias target in the light theme. */
  readonly l: Path | null
  /** Alias target in the dark theme. */
  readonly d: Path | null
  /** True for a color. */
  readonly c: boolean
}

/** The semantic aliases the ink arc reroutes, each to the primitive it
 * reads at a hue inside the arc, in both themes. The page store writes the same
 * targets as overrides, and the graphs draw a ribbon for each. */
export const INK_ARC_TARGETS: Readonly<Record<string, string>> = {
  'semantic.accent.solid': 'primitives.color.brand.85',
  'semantic.accent.solidHover': 'primitives.color.brand.72',
  'semantic.text.onAccent': 'primitives.color.neutral.8',
}

/** The phone's ribbons: finer roots and a shorter fade for a 358px frame. */
export const NARROW_RIBBON: Ribbon = {
  rootBase: 1.3,
  rootGain: 0.6,
  tipRatio: 0.45,
  opacity: 0.78,
  opacityFloor: 0.25,
  fade: 170,
}

export interface RibbonEdge<Path extends string = string> {
  readonly from: Path
  readonly to: Path
  /** Which theme draws this reference, or null when both do. */
  readonly only: 'light' | 'dark' | null
  /** Which route draws this reference: the ink arc's, the theme's own for a
   * token the ink arc reroutes, or null for a reference no route swaps. */
  readonly route: 'ink' | 'theme' | null
  /** The reader's layer, the first segment of its path. */
  readonly layer: string
  /** True when the reader is a color, so the ribbon takes the target's value. */
  readonly color: boolean
  readonly run: number
  readonly d: string
  /** The rest opacity, faded by the run. */
  readonly rest: string
}

/** How many component tokens read a token in either theme. */
const reachOf = (tokens: readonly GraphToken[], path: string) =>
  tokens.filter(
    token =>
      token.p.startsWith('component.') && (token.l === path || token.d === path)
  ).length

/** One ribbon from a target up to its reader, or null when the layout has no
 * position for one of them. */
export function ribbonShape(
  tokens: readonly GraphToken[],
  positionOf: (path: string) => Placed | undefined,
  style: Ribbon,
  from: string,
  to: string
): { readonly d: string; readonly run: number } | null {
  const upper = positionOf(from)
  const lower = positionOf(to)
  if (upper === undefined || lower === undefined) {
    return null
  }
  const reach = to.startsWith('primitives.')
    ? Math.max(1, reachOf(tokens, from))
    : 1
  const root = style.rootBase + style.rootGain * Math.sqrt(reach)
  return {
    d: ribbonPath(lower, upper, root, root * style.tipRatio),
    run: Math.abs(upper.x - lower.x),
  }
}

/** Every reference as a ribbon, long runs first so short ones stay readable on
 * top. With inkRoutes, each token the ink arc reroutes also gets the ribbon to
 * its ink target, and the function marks its theme ribbons so the page can swap
 * them while the arc holds. */
export function ribbonEdges<Path extends string>(
  tokens: readonly GraphToken<Path>[],
  positionOf: (path: string) => Placed | undefined,
  style: Ribbon,
  { inkRoutes = false }: { readonly inkRoutes?: boolean } = {}
): readonly RibbonEdge<Path>[] {
  return tokens
    .flatMap(token => {
      const inkTarget = inkRoutes ? INK_ARC_TARGETS[token.p] : undefined
      const route = inkTarget === undefined ? null : ('theme' as const)
      const targets: readonly (readonly [
        Path | null,
        'light' | 'dark' | null,
        'ink' | 'theme' | null,
      ])[] = [
        ...(token.l === token.d
          ? [[token.l, null, route] as const]
          : [
              [token.l, 'light', route] as const,
              [token.d, 'dark', route] as const,
            ]),
        ...(inkTarget === undefined
          ? []
          : [[inkTarget as Path, null, 'ink'] as const]),
      ]
      return targets.flatMap(([to, only, route]) => {
        const shape =
          to === null
            ? null
            : ribbonShape(tokens, positionOf, style, token.p, to)
        if (to === null || shape === null) {
          return []
        }
        return [
          {
            from: token.p,
            to,
            only,
            route,
            layer: token.p.split('.')[0],
            color: token.c,
            run: shape.run,
            d: shape.d,
            rest: (
              style.opacity *
              Math.max(style.opacityFloor, 1 - shape.run / style.fade)
            ).toFixed(3),
          },
        ]
      })
    })
    .sort((a, b) => b.run - a.run)
}
