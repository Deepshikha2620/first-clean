const fs = require("node:fs");
const path = require("node:path");
const products = require("./products");
const { renderCatalogCard } = require("./server");

const output = path.join(__dirname, "public");
const publicFiles = ["policies.html", "policies.js", "styles.css", "products.js", "script.js"];

fs.mkdirSync(output, { recursive: true });
for (const filename of ["admin.html", "admin.css", "admin.js"]) {
  fs.rmSync(path.join(output, filename), { force: true });
}
for (const filename of publicFiles) fs.copyFileSync(path.join(__dirname, filename), path.join(output, filename));
fs.cpSync(path.join(__dirname, "assests"), path.join(output, "assests"), { recursive: true });

const cards = products.map(renderCatalogCard).join("");
const page = fs.readFileSync(path.join(__dirname, "index.html"), "utf8").replace("<!-- catalog -->", () => cards);
fs.writeFileSync(path.join(output, "index.html"), page);
