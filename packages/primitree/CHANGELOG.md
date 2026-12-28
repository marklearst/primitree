# Changelog

## 1.0.0-next.2

### Patch Changes

- Updated dependencies [54e04c3]
  - @primitree/cli@1.0.0-next.2

## 1.0.0-next.1 (2026-08-17)

### Patch Changes

- Accept npm's prerelease bootstrap dist-tags and complete the package-family
  release after the `1.0.0-next.0` attempt stopped after publishing
  `@primitree/core`.
- Updated dependencies
  - @primitree/cli@1.0.0-next.1

## 1.0.0-next.0 (2026-08-17)

Release record: This version was not published. The package-family attempt
stopped after `@primitree/core` reached npm.

### Major Changes

- Launch the Primitree 1.0 package family.

  - `@primitree/core` normalizes Figma variables, resolves aliases, compares
    revisions, and evaluates token policy.
  - `@primitree/dtcg` reads DTCG 2025.10 tokens and builds DTCG, Resolver, CSS,
    Tailwind CSS, and TypeScript output.
  - `@primitree/cli` checks, inspects, compares, and builds configured token
    projects.
  - `@primitree/hooks` reads generated token output in React applications.
  - `@primitree/mcp` exposes loaded token graphs to MCP clients.
  - `primitree` provides the unscoped `primitree` command through
    `@primitree/cli`.

### Patch Changes

- Updated dependencies
  - @primitree/cli@1.0.0-next.0

Initial prerelease of the unscoped `primitree` command launcher.
