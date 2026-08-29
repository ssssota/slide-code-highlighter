import { render } from "preact";
import "@fontsource/fira-code/latin-400.css";
import "@fontsource/geist-mono/latin-400.css";
import "@fontsource/google-sans-code/latin-400.css";
import "@fontsource/inconsolata/latin-400.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/roboto-mono/latin-400.css";
import "@fontsource/source-code-pro/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ubuntu-mono/latin-400.css";
import "./index.css";
import { App } from "./app.tsx";

render(<App />, document.getElementById("app")!);
