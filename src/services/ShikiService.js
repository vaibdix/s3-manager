// src/services/ShikiService.js
import { createHighlighterCore } from "shiki/core";
import { createOnigurumaEngine } from "shiki/engine/oniguruma";
import javascript from "shiki/langs/javascript.mjs";
import html from "shiki/langs/html.mjs";
import css from "shiki/langs/css.mjs";
import githubDark from "shiki/themes/github-dark.mjs";

class ShikiService {
  constructor() {
    this.highlighter = null;
    this.initPromise = null;
    this.isLoaded = false;
    this.THEME_NAME = "github-dark";
    this._LANGS = Object.freeze([javascript, html, css]);
    this._THEMES = Object.freeze([githubDark]);
  }

  _isBrowser() {
    return typeof window !== "undefined" && typeof document !== "undefined";
  }

  getLanguageFromFileName(fileName = "") {
    const ext = (fileName.split(".").pop() || "").toLowerCase();
    const map = {
      js: "javascript",
      mjs: "javascript",
      cjs: "javascript",
      jsx: "javascript",
      html: "html",
      htm: "html",
      css: "css",
      txt: "text",
      text: "text",
      log: "text",
    };
    return map[ext] || "text";
  }

  async initialize() {
    if (!this._isBrowser()) return null;
    if (this.isLoaded && this.highlighter) return this.highlighter;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const highlighter = await createHighlighterCore({
        themes: this._THEMES,
        langs: this._LANGS,
        engine: createOnigurumaEngine(import("shiki/wasm")),
      });

      this.highlighter = highlighter;
      this.isLoaded = true;
      return highlighter;
    })();

    try {
      return await this.initPromise;
    } finally {
      if (!this.isLoaded) this.initPromise = null;
    }
  }

  async highlightCode(code, fileName) {
    const lang = this.getLanguageFromFileName(fileName);
    if (lang === "text") {
      return {
        success: true,
        html: this.getFallbackHTML(code, fileName),
        language: "text",
        theme: this.THEME_NAME,
      };
    }

    try {
      const highlighter = await this.initialize();
      if (!highlighter) {
        return {
          success: false,
          html: this.getFallbackHTML(code, fileName),
          language: lang,
          theme: this.THEME_NAME,
        };
      }

      const html = highlighter.codeToHtml(String(code ?? ""), {
        lang,
        theme: this.THEME_NAME,
      });

      return { success: true, html, language: lang, theme: this.THEME_NAME };
    } catch (error) {
      console.error("Shiki highlighting error:", error);
      return {
        success: false,
        html: this.getFallbackHTML(code, fileName),
        language: lang,
        theme: this.THEME_NAME,
      };
    }
  }

  getFallbackHTML(code, fileName) {
    const language = this.getLanguageFromFileName(fileName);
    const escaped = String(code ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

    return `<pre style="background:#0d1117;color:#e6edf3;padding:1rem;border-radius:6px;overflow:auto;line-height:1.6;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,'Liberation Mono','Courier New',monospace;font-size:13px;">
    <code data-language="${language}">${escaped}</code>
    </pre>`;
  }

  dispose() {
    this.highlighter = null;
    this.isLoaded = false;
    this.initPromise = null;
  }
}

export const shikiService = new ShikiService();
export { ShikiService };
