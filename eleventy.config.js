import { HtmlBasePlugin } from "@11ty/eleventy";
import markdownIt from "markdown-it";

const md = markdownIt({ html: false, linkify: false, typographer: false });
// External links in content open in a new tab.
const defaultLink = md.renderer.rules.link_open || ((t, i, o, e, self) => self.renderToken(t, i, o));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet("href") || "";
  if (/^https?:\/\//.test(href)) { tokens[idx].attrSet("target", "_blank"); tokens[idx].attrSet("rel", "noopener"); }
  return defaultLink(tokens, idx, options, env, self);
};

// [[text]] marks content still to write: shown as a highlighted placeholder.
const placeholders = (html) =>
  String(html).replace(/\[\[(.+?)\]\]/g, '<span class="ph">$1</span>');

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  for (const dir of ["css", "js", "img", "fonts", "files"]) {
    eleventyConfig.addPassthroughCopy(`src/${dir}`);
  }
  eleventyConfig.addPassthroughCopy({ "src/favicon.svg": "favicon.svg" });

  // Block markdown (paragraphs) and inline markdown (no <p>), both with placeholders.
  eleventyConfig.addFilter("md", (s) => placeholders(md.render(String(s || ""))));
  eleventyConfig.addFilter("mdi", (s) => placeholders(md.renderInline(String(s || ""))));
  eleventyConfig.addFilter("pad2", (n) => String(n).padStart(2, "0"));

  eleventyConfig.addCollection("projects", (api) =>
    api.getFilteredByGlob("src/projects/*.md").sort((a, b) => (a.data.order || 0) - (b.data.order || 0))
  );

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
