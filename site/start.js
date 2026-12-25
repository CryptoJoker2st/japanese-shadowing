// Local files have opaque origins. Use a classic script without module fetches.
function startupError() {
  const message = navigator.language.startsWith("ja")
    ? "フォルダ全体を解凍するか、Japanese-Shadowing.html を開いてください。"
    : navigator.language.startsWith("zh")
      ? "请先完整解压文件夹，或直接打开单文件版 Japanese-Shadowing.html。"
      : "Extract the entire folder or open the standalone Japanese-Shadowing.html.";
  document.querySelector("h1").textContent = message;
}

function openLocalApp() {
  const script = document.createElement("script");
  script.src = "./file-app.js";
  script.onerror = startupError;
  document.head.append(script);
}

if (location.protocol === "file:") {
  // A local installation can opt into its own offline library. Never request
  // local materials from a hosted page or include them in the public build.
  if (location.pathname.endsWith("/site/index.html") && !location.search) {
    const marker = new Image();
    marker.onload = () => location.replace("../.local/Japanese-Shadowing.html");
    marker.onerror = openLocalApp;
    marker.src = "./local-library.svg";
  } else openLocalApp();
} else {
  import("./studio.js").catch(startupError);
}
