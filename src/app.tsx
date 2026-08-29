import { signal } from "@preact/signals";
import * as stylex from "@stylexjs/stylex";
import type { CSSProperties, TargetedClipboardEvent, TargetedEvent } from "preact";
import { createHighlighterCore, type ThemedToken, type TokensResult } from "shiki/core";
import { createOnigurumaEngine } from "shiki/engine/oniguruma";
import { styles } from "./app.stylex";

const DEFAULT_CODE = `type Speaker = {
  name: string
  topic: string
}

const speakers: Speaker[] = [
  { name: 'Aiko', topic: 'Design systems' },
  { name: 'Ren', topic: 'TypeScript' },
]

export const agenda = speakers.map(({ name, topic }) =>
  \`${"${name}"} — \${topic}\`,
)`;

type Language =
  | "typescript"
  | "javascript"
  | "tsx"
  | "jsx"
  | "html"
  | "css"
  | "json"
  | "markdown"
  | "python"
  | "ruby"
  | "go"
  | "rust"
  | "java"
  | "kotlin"
  | "swift"
  | "shellscript"
  | "sql"
  | "yaml";

type Theme =
  | "github-dark"
  | "github-light"
  | "vitesse-dark"
  | "vitesse-light"
  | "dracula"
  | "nord"
  | "one-dark-pro"
  | "min-light";

type CodeFont =
  | "Roboto Mono"
  | "Inconsolata"
  | "JetBrains Mono"
  | "Source Code Pro"
  | "IBM Plex Mono"
  | "Geist Mono"
  | "Fira Code"
  | "Google Sans Code"
  | "Ubuntu Mono";

type LanguageOption = {
  value: Language;
  label: string;
};

type ThemeOption = {
  value: Theme;
  label: string;
};

type FontOption = {
  value: CodeFont;
  label: string;
};

const languages: LanguageOption[] = [
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
  { value: "tsx", label: "TSX" },
  { value: "jsx", label: "JSX" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "json", label: "JSON" },
  { value: "markdown", label: "Markdown" },
  { value: "python", label: "Python" },
  { value: "ruby", label: "Ruby" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "java", label: "Java" },
  { value: "kotlin", label: "Kotlin" },
  { value: "swift", label: "Swift" },
  { value: "shellscript", label: "Shell" },
  { value: "sql", label: "SQL" },
  { value: "yaml", label: "YAML" },
];

const themes: ThemeOption[] = [
  { value: "github-dark", label: "GitHub Dark" },
  { value: "github-light", label: "GitHub Light" },
  { value: "vitesse-dark", label: "Vitesse Dark" },
  { value: "vitesse-light", label: "Vitesse Light" },
  { value: "dracula", label: "Dracula" },
  { value: "nord", label: "Nord" },
  { value: "one-dark-pro", label: "One Dark Pro" },
  { value: "min-light", label: "Min Light" },
];

const fonts: FontOption[] = [
  { value: "Roboto Mono", label: "Roboto Mono" },
  { value: "Inconsolata", label: "Inconsolata" },
  { value: "JetBrains Mono", label: "JetBrains Mono" },
  { value: "Source Code Pro", label: "Source Code Pro" },
  { value: "IBM Plex Mono", label: "IBM Plex Mono" },
  { value: "Geist Mono", label: "Geist Mono" },
  { value: "Fira Code", label: "Fira Code" },
  { value: "Google Sans Code", label: "Google Sans Code" },
  { value: "Ubuntu Mono", label: "Ubuntu Mono" },
];

const fontLoaders = {
  "Roboto Mono": () => import("@fontsource/roboto-mono/latin-400.css"),
  Inconsolata: () => import("@fontsource/inconsolata/latin-400.css"),
  "JetBrains Mono": () => import("@fontsource/jetbrains-mono/latin-400.css"),
  "Source Code Pro": () => import("@fontsource/source-code-pro/latin-400.css"),
  "IBM Plex Mono": () => import("@fontsource/ibm-plex-mono/latin-400.css"),
  "Geist Mono": () => import("@fontsource/geist-mono/latin-400.css"),
  "Fira Code": () => import("@fontsource/fira-code/latin-400.css"),
  "Google Sans Code": () => import("@fontsource/google-sans-code/latin-400.css"),
  "Ubuntu Mono": () => import("@fontsource/ubuntu-mono/latin-400.css"),
} satisfies Record<CodeFont, () => Promise<unknown>>;

const loadedFontStyles = new Map<CodeFont, Promise<void>>();

function loadCodeFont(font: CodeFont) {
  const cached = loadedFontStyles.get(font);
  if (cached) return cached;

  const loading = fontLoaders[font]()
    .then(async () => {
      await document.fonts.load(`400 16px "${font}"`, "ABCabc123");
    })
    .catch((error: unknown) => {
      loadedFontStyles.delete(font);
      throw error;
    });

  loadedFontStyles.set(font, loading);
  return loading;
}

const languageLoaders = {
  typescript: () => import("shiki/dist/langs/typescript.mjs"),
  javascript: () => import("shiki/dist/langs/javascript.mjs"),
  tsx: () => import("shiki/dist/langs/tsx.mjs"),
  jsx: () => import("shiki/dist/langs/jsx.mjs"),
  html: () => import("shiki/dist/langs/html.mjs"),
  css: () => import("shiki/dist/langs/css.mjs"),
  json: () => import("shiki/dist/langs/json.mjs"),
  markdown: () => import("shiki/dist/langs/markdown.mjs"),
  python: () => import("shiki/dist/langs/python.mjs"),
  ruby: () => import("shiki/dist/langs/ruby.mjs"),
  go: () => import("shiki/dist/langs/go.mjs"),
  rust: () => import("shiki/dist/langs/rust.mjs"),
  java: () => import("shiki/dist/langs/java.mjs"),
  kotlin: () => import("shiki/dist/langs/kotlin.mjs"),
  swift: () => import("shiki/dist/langs/swift.mjs"),
  shellscript: () => import("shiki/dist/langs/shellscript.mjs"),
  sql: () => import("shiki/dist/langs/sql.mjs"),
  yaml: () => import("shiki/dist/langs/yaml.mjs"),
} satisfies Record<Language, () => Promise<{ default: unknown }>>;

const themeLoaders = {
  "github-dark": () => import("shiki/dist/themes/github-dark.mjs"),
  "github-light": () => import("shiki/dist/themes/github-light.mjs"),
  "vitesse-dark": () => import("shiki/dist/themes/vitesse-dark.mjs"),
  "vitesse-light": () => import("shiki/dist/themes/vitesse-light.mjs"),
  dracula: () => import("shiki/dist/themes/dracula.mjs"),
  nord: () => import("shiki/dist/themes/nord.mjs"),
  "one-dark-pro": () => import("shiki/dist/themes/one-dark-pro.mjs"),
  "min-light": () => import("shiki/dist/themes/min-light.mjs"),
} satisfies Record<Theme, () => Promise<{ default: unknown }>>;

const highlighterPromise = createHighlighterCore({
  engine: createOnigurumaEngine(import("shiki/wasm").then((module) => module.default)),
  langs: [],
  themes: [],
});
const loadedLanguages = new Map<Language, Promise<void>>();
const loadedThemes = new Map<Theme, Promise<void>>();

async function loadLanguage(selectedLanguage: Language) {
  const highlighter = await highlighterPromise;
  let loading = loadedLanguages.get(selectedLanguage);
  if (!loading) {
    loading = highlighter.loadLanguage(
      languageLoaders[selectedLanguage]().then((module) => module.default),
    );
    loadedLanguages.set(selectedLanguage, loading);
  }
  await loading;
  return highlighter;
}

async function loadTheme(selectedTheme: Theme) {
  const highlighter = await highlighterPromise;
  let loading = loadedThemes.get(selectedTheme);
  if (!loading) {
    loading = highlighter.loadTheme(themeLoaders[selectedTheme]().then((module) => module.default));
    loadedThemes.set(selectedTheme, loading);
  }
  await loading;
  return highlighter;
}

function readStoredValue(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

const storedLanguage = readStoredValue("slide-code-highlighter:language", "typescript");
const storedTheme = readStoredValue("slide-code-highlighter:theme", "github-dark");
const storedFont = readStoredValue("slide-code-highlighter:font", "Roboto Mono");
const storedFontSize = Number(readStoredValue("slide-code-highlighter:font-size", "24"));
const code = signal(readStoredValue("slide-code-highlighter:code", DEFAULT_CODE));
const language = signal<Language>(
  languages.some((option) => option.value === storedLanguage)
    ? (storedLanguage as Language)
    : "typescript",
);
const theme = signal<Theme>(
  themes.some((option) => option.value === storedTheme) ? (storedTheme as Theme) : "github-dark",
);
const codeFont = signal<CodeFont>(
  fonts.some((option) => option.value === storedFont) ? (storedFont as CodeFont) : "Roboto Mono",
);
const appliedCodeFont = signal<CodeFont | null>(null);
const fontSize = signal(
  Number.isFinite(storedFontSize) ? Math.min(42, Math.max(14, storedFontSize)) : 24,
);
const highlighted = signal<TokensResult | null>(null);
const highlighting = signal(true);
const copied = signal(false);
let highlightRequest = 0;
let fontRequest = 0;
let copiedTimer: number | undefined;

async function applyCodeFont(font: CodeFont) {
  const request = ++fontRequest;

  try {
    await loadCodeFont(font);
    if (request === fontRequest) appliedCodeFont.value = font;
  } catch {
    // Keep the previous font when a lazy-loaded asset is unavailable.
  }
}

void applyCodeFont(codeFont.value);

function codeFontFamily() {
  return appliedCodeFont.value
    ? `'${appliedCodeFont.value}', ui-monospace, monospace`
    : "ui-monospace, SFMono-Regular, Consolas, monospace";
}

function persistSettings() {
  try {
    localStorage.setItem("slide-code-highlighter:code", code.value);
    localStorage.setItem("slide-code-highlighter:language", language.value);
    localStorage.setItem("slide-code-highlighter:theme", theme.value);
    localStorage.setItem("slide-code-highlighter:font", codeFont.value);
    localStorage.setItem("slide-code-highlighter:font-size", String(fontSize.value));
  } catch {
    // Storage can be unavailable in private or restricted contexts.
  }
}

async function updateHighlight() {
  const request = ++highlightRequest;
  const source = code.value;
  const selectedLanguage = language.value;
  const selectedTheme = theme.value;
  highlighting.value = true;

  try {
    const [highlighter] = await Promise.all([
      loadLanguage(selectedLanguage),
      loadTheme(selectedTheme),
    ]);
    const result = highlighter.codeToTokens(source, {
      lang: selectedLanguage,
      theme: selectedTheme,
    });

    if (request === highlightRequest) {
      highlighted.value = result;
      highlighting.value = false;
    }
  } catch {
    if (request === highlightRequest) {
      highlighted.value = null;
      highlighting.value = false;
    }
  }
}

void updateHighlight();

function commitChange(update: () => void) {
  update();
  persistSettings();
  void updateHighlight();
}

function tokenStyle(token: ThemedToken): CSSProperties {
  const fontStyle = token.fontStyle ?? 0;

  return {
    color: token.color,
    backgroundColor: token.bgColor,
    fontStyle: fontStyle & 1 ? "italic" : undefined,
    fontWeight: fontStyle & 2 ? 700 : undefined,
    textDecoration:
      [fontStyle & 4 ? "underline" : "", fontStyle & 8 ? "line-through" : ""]
        .filter(Boolean)
        .join(" ") || undefined,
    ...token.htmlStyle,
  };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function styleObjectToString(value: CSSProperties) {
  return Object.entries(value)
    .filter((entry): entry is [string, string | number] => entry[1] !== undefined)
    .map(([property, propertyValue]) => {
      const cssProperty = property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      return `${cssProperty}:${propertyValue}`;
    })
    .join(";");
}

function tokensToHtml(result: TokensResult) {
  return result.tokens
    .map((line) =>
      line
        .map(
          (token) =>
            `<span style="${styleObjectToString(tokenStyle(token))}">${escapeHtml(token.content)}</span>`,
        )
        .join(""),
    )
    .join("\n");
}

function clipboardDocument(innerHtml: string, result: TokensResult, size: number) {
  return `<pre style="margin:0;padding:24px;background:${result.bg ?? "#0d1117"};color:${result.fg ?? "#e6edf3"};font-family:'${codeFont.value}','SFMono-Regular',Consolas,monospace;font-size:${size}px;line-height:1.55;tab-size:2;white-space:pre"><code style="font:inherit;white-space:pre">${innerHtml}</code></pre>`;
}

function announceCopied() {
  copied.value = true;
  if (copiedTimer !== undefined) window.clearTimeout(copiedTimer);
  copiedTimer = window.setTimeout(() => {
    copied.value = false;
  }, 1800);
}

async function copyAll() {
  const result = highlighted.value;
  if (!result) return;

  const richHtml = clipboardDocument(tokensToHtml(result), result, fontSize.value);

  try {
    if (navigator.clipboard?.write && "ClipboardItem" in window) {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": new Blob([code.value], { type: "text/plain" }),
          "text/html": new Blob([richHtml], { type: "text/html" }),
        }),
      ]);
    } else {
      await navigator.clipboard.writeText(code.value);
    }
    announceCopied();
  } catch {
    const selection = window.getSelection();
    const preview = document.querySelector<HTMLElement>("[data-copy-surface]");
    if (!selection || !preview) return;

    const range = document.createRange();
    range.selectNodeContents(preview);
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand("copy");
    selection.removeAllRanges();
    announceCopied();
  }
}

function copySelection(event: TargetedClipboardEvent<HTMLElement>) {
  const selection = window.getSelection();
  const result = highlighted.value;
  if (!selection || !result || selection.rangeCount === 0 || selection.isCollapsed) return;

  const surface = event.currentTarget;
  const range = selection.getRangeAt(0);
  if (!surface.contains(range.commonAncestorContainer)) return;
  if (!event.clipboardData) return;

  const contents = document.createElement("div");
  contents.append(range.cloneContents());
  const copiedCode = contents.querySelector("code") ?? contents;
  copiedCode.querySelectorAll("span:not([style])").forEach((span) => {
    span.replaceWith(...span.childNodes);
  });
  event.clipboardData.setData("text/plain", selection.toString());
  event.clipboardData.setData(
    "text/html",
    clipboardDocument(copiedCode.innerHTML, result, fontSize.value),
  );
  event.preventDefault();
  announceCopied();
}

function Icon({ name }: { name: "braces" | "copy" | "check" | "sparkles" }) {
  if (name === "braces") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...stylex.props(styles.icon)}>
        <path d="M8.5 3.5H7A2.5 2.5 0 0 0 4.5 6v3A2.5 2.5 0 0 1 2 11.5 2.5 2.5 0 0 1 4.5 14v4A2.5 2.5 0 0 0 7 20.5h1.5M15.5 3.5H17A2.5 2.5 0 0 1 19.5 6v3a2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0-2.5 2.5v4a2.5 2.5 0 0 1-2.5 2.5h-1.5" />
      </svg>
    );
  }

  if (name === "copy") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...stylex.props(styles.smallIcon)}>
        <rect x="8" y="8" width="12" height="12" rx="2" />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </svg>
    );
  }

  if (name === "check") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...stylex.props(styles.smallIcon)}>
        <path d="m5 12 4 4L19 6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...stylex.props(styles.tinyIcon)}>
      <path d="m12 3 1.25 4.25L17.5 8.5l-4.25 1.25L12 14l-1.25-4.25L6.5 8.5l4.25-1.25L12 3ZM18.5 15l.65 2.35L21.5 18l-2.35.65L18.5 21l-.65-2.35L15.5 18l2.35-.65L18.5 15Z" />
    </svg>
  );
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} {...stylex.props(styles.field)}>
      <span {...stylex.props(styles.fieldLabel)}>{label}</span>
      <span {...stylex.props(styles.selectWrap)}>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          {...stylex.props(styles.select)}
        >
          {options.map((option) => (
            <option value={option.value} key={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 20 20" aria-hidden="true" {...stylex.props(styles.chevron)}>
          <path d="m6 8 4 4 4-4" />
        </svg>
      </span>
    </label>
  );
}

function EditorPanel() {
  const lineCount = code.value.split("\n").length;

  return (
    <section {...stylex.props(styles.panel)} aria-labelledby="input-heading">
      <div {...stylex.props(styles.panelHeader)}>
        <div>
          <div {...stylex.props(styles.eyebrow)}>01 · SOURCE</div>
          <h2 id="input-heading" {...stylex.props(styles.panelTitle)}>
            Paste your code
          </h2>
        </div>
        <div {...stylex.props(styles.lineCount)}>{lineCount} lines</div>
      </div>

      <div {...stylex.props(styles.controls)}>
        <SelectField
          id="language"
          label="Language"
          value={language.value}
          options={languages}
          onChange={(value) =>
            commitChange(() => {
              language.value = value as Language;
            })
          }
        />
      </div>

      <div {...stylex.props(styles.editorWrap)}>
        <textarea
          value={code.value}
          onInput={(event: TargetedEvent<HTMLTextAreaElement>) =>
            commitChange(() => {
              code.value = event.currentTarget.value;
            })
          }
          spellcheck={false}
          aria-label="Source code"
          style={{ fontFamily: codeFontFamily() }}
          {...stylex.props(styles.editor)}
        />
      </div>
    </section>
  );
}

function CodeTokens({ result }: { result: TokensResult }) {
  return (
    <>
      {result.tokens.map((line, lineIndex) => (
        <span key={lineIndex}>
          {line.map((token, tokenIndex) => (
            <span key={`${lineIndex}-${tokenIndex}`} style={tokenStyle(token)}>
              {token.content}
            </span>
          ))}
          {lineIndex < result.tokens.length - 1 ? "\n" : null}
        </span>
      ))}
    </>
  );
}

function PreviewPanel() {
  const result = highlighted.value;

  return (
    <section {...stylex.props(styles.panel)} aria-labelledby="preview-heading">
      <div {...stylex.props(styles.panelHeader)}>
        <div>
          <div {...stylex.props(styles.eyebrow)}>02 · OUTPUT</div>
          <h2 id="preview-heading" {...stylex.props(styles.panelTitle)}>
            Copy to your slides
          </h2>
        </div>
        <button
          type="button"
          onClick={() => void copyAll()}
          disabled={!result}
          {...stylex.props(styles.copyButton, copied.value && styles.copyButtonDone)}
        >
          <Icon name={copied.value ? "check" : "copy"} />
          {copied.value ? "Copied" : "Copy all"}
        </button>
      </div>

      <div {...stylex.props(styles.controls, styles.previewControls)}>
        <SelectField
          id="theme"
          label="Theme"
          value={theme.value}
          options={themes}
          onChange={(value) =>
            commitChange(() => {
              theme.value = value as Theme;
            })
          }
        />
        <SelectField
          id="font-family"
          label="Font"
          value={codeFont.value}
          options={fonts}
          onChange={(value) => {
            codeFont.value = value as CodeFont;
            persistSettings();
            void applyCodeFont(codeFont.value);
          }}
        />
        <label htmlFor="font-size" {...stylex.props(styles.field, styles.rangeField)}>
          <span {...stylex.props(styles.fieldLabel)}>Type size</span>
          <span {...stylex.props(styles.rangeRow)}>
            <input
              id="font-size"
              type="range"
              min="14"
              max="42"
              step="1"
              value={fontSize.value}
              onInput={(event: TargetedEvent<HTMLInputElement>) => {
                fontSize.value = Number(event.currentTarget.value);
                persistSettings();
              }}
              {...stylex.props(styles.range)}
            />
            <output htmlFor="font-size" {...stylex.props(styles.rangeValue)}>
              {fontSize.value}px
            </output>
          </span>
        </label>
      </div>

      <div {...stylex.props(styles.previewFrame)}>
        <div {...stylex.props(styles.previewScroller)}>
          {result ? (
            <pre
              data-copy-surface
              tabIndex={0}
              onCopy={copySelection}
              aria-label="Highlighted code. Select and copy, or use Copy all."
              style={{
                backgroundColor: result.bg,
                color: result.fg,
                fontFamily: codeFontFamily(),
                fontSize: `${fontSize.value}px`,
              }}
              {...stylex.props(styles.preview)}
            >
              <code {...stylex.props(styles.previewCode)}>
                <CodeTokens result={result} />
              </code>
            </pre>
          ) : (
            <div {...stylex.props(styles.loadingState)}>
              {highlighting.value ? "Loading Shiki…" : "Unable to highlight this code."}
            </div>
          )}
        </div>
      </div>

      <div {...stylex.props(styles.copyHint)}>
        <Icon name="sparkles" />
        <span>
          Copy all writes rich text and plain text together, so your slide editor can keep the
          colors without turning every line into a paragraph.
        </span>
      </div>
    </section>
  );
}

export function App() {
  return (
    <div {...stylex.props(styles.page)}>
      <main {...stylex.props(styles.workspace)}>
        <EditorPanel />
        <PreviewPanel />
      </main>

      <div role="status" aria-live="polite" {...stylex.props(styles.srOnly)}>
        {copied.value ? "Code copied to clipboard" : ""}
      </div>
    </div>
  );
}
