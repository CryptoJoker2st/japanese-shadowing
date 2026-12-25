const paths = {
  menu: "M3 6h18M3 12h18M3 18h18",
  wave: "M3 10v4m4-9v14m5-17v20m5-16v12m4-8v4",
  chart: "M4 20V9m8 11V3m8 17v-7",
  keys: "M2 5h20v14H2zM5 9h.1m3 0h.1m3 0h.1m3 0h.1m3 0h.1M5 12h.1m3 0h.1m3 0h.1m3 0h.1m3 0h.1M8 15h8",
  moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  x: "M6 6l12 12M6 18 18 6",
  search: "M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0m-2 5 6 6",
  filter: "M3 6h5m5 0h8M3 17h9m5 0h4M8 4h5v4H8zM12 15h5v4h-5z",
  plus: "M12 5v14M5 12h14",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3",
  star: "M12 2l3 6.4 7 1-5 5 .9 7-5.9-3.5-6 3.5 1-7-5-5 7-1Z",
  check: "M4 12l5 5L20 6",
  phones:
    "M3 16v-4a9 9 0 0 1 18 0v4M3 13h4v7H5q-2 0-2-2zM21 13h-4v7h2q2 0 2-2z",
  book: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  prev: "M6 5v14M18 5 8 12l10 7z",
  next: "M18 5v14M6 5l10 7-10 7z",
  back: "M8 3 4 7l4 4M4 7h9a7 7 0 1 1-7 10",
  forward: "M16 3l4 4-4 4m4-4h-9a7 7 0 1 0 7 10",
  play: "M7 4l13 8-13 8z",
  pause: "M6 5h4v14H6zM14 5h4v14h-4z",
  loop: "M4 10V9a4 4 0 0 1 4-4h12m-3-3 3 3-3 3m3 6v1a4 4 0 0 1-4 4H4m3-3-3 3 3 3",
  mic: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4M9 22h6",
  edit: "M4 16 16 4l4 4L8 20l-5 1zM14 6l4 4",
};
export function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", paths[name]);
  if (["play", "pause", "prev", "next"].includes(name))
    path.setAttribute("fill", "currentColor");
  svg.append(path);
  return svg;
}
