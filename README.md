# Slides Code Highlighter

A focused editor for turning source code into slide-ready rich text.

Inspired by [SlidesCodeHighlighter](https://github.com/romannurik/slidescodehighlighter) and [shiki-playground](https://github.com/shikijs/shiki-playground).

## Features

- Shiki syntax highlighting with a curated language and theme picker
- Explicit language switching that never replaces the source code
- Rich HTML and plain-text clipboard formats in a single copy action
- Inline token markup and literal newlines to avoid one paragraph per line
- Persistent editor settings powered by Preact Signals
- Responsive, flat UI built with StyleX

## Development

```sh
pnpm install
pnpm dev
```

Create a production build with `pnpm build`.
