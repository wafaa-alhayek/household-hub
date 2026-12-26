// Builds www/ for the Android app from the web app one folder up. The web app is
// not changed: this only copies it and puts the libraries it needs inside the
// app, so that it opens with no internet from the very first launch.
import fs from "node:fs";
const src = "../", out = "www/";
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out + "firebase", { recursive: true });
let html = fs.readFileSync(src + "index.html", "utf8");
const swap = (a, b) => { if (html.split(a).length !== 2) throw new Error("expected exactly once in index.html: " + a); html = html.replace(a, () => b); };

const version = html.match(/FIREBASE_SDK_VERSION\s*=\s*"([^"]+)"/)[1];
fs.mkdirSync(".cache", { recursive: true });
for (const f of ["firebase-app.js", "firebase-firestore.js", "firebase-auth.js"]) {
  const cached = `.cache/${version}-${f}`;
  if (!fs.existsSync(cached)) {
    const r = await fetch(`https://www.gstatic.com/firebasejs/${version}/${f}`);
    if (!r.ok) throw new Error(`${f}: ${r.status}`);
    fs.writeFileSync(cached, await r.text());
  }
  fs.writeFileSync(out + "firebase/" + f, fs.readFileSync(cached, "utf8").replaceAll(`https://www.gstatic.com/firebasejs/${version}/`, "./"));
}
swap("const base=`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/`;", 'const base="./firebase/";');
swap('<script src="./qrcode.min.js"></script>', '<script src="./qrcode.min.js"></script>\n<script src="./jsQR.js"></script>');
fs.writeFileSync(out + "index.html", html);
for (const f of ["qrcode.min.js", "manifest.json", "icon.svg", "icon-192.png", "icon-512.png"]) fs.copyFileSync(src + f, out + f);
fs.cpSync(src + "fonts", out + "fonts", { recursive: true });
fs.copyFileSync("node_modules/jsqr/dist/jsQR.js", out + "jsQR.js");
console.log("www ready, firebase", version);
