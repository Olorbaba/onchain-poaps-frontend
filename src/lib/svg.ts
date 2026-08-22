import { optimize } from "svgo/browser";

export function validateSvg(svg: string): { ok: boolean; error?: string } {
  if (!svg.trim().startsWith("<svg")) return { ok: false, error: "Paste a complete SVG document starting with <svg>." };
  if (!/xmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/.test(svg)) return { ok: false, error: "SVG must include the xmlns namespace." };
  if (/<(script|foreignObject|iframe|object|embed)/i.test(svg)) return { ok: false, error: "Scripted or embedded objects are not allowed." };
  if (/url\(\s*['"]?https?:/i.test(svg)) return { ok: false, error: "External references are not allowed; all artwork must be onchain." };
  if (svg.length > 180_000) return { ok: false, error: `SVG is too large (${Math.round(svg.length / 1024)} KB). Optimize it below 120 KB.` };
  return { ok: true };
}

export async function optimizeSvg(svg: string): Promise<string> {
  const result = optimize(svg, {
    multipass: true,
    plugins: ["preset-default", "removeDimensions", { name: "addAttributesToSVGElement", params: { attributes: [{ xmlns: "http://www.w3.org/2000/svg" }] } }]
  });
  return typeof result.data === "string" ? result.data : svg;
}
