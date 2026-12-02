import { copyFileSync, existsSync, writeFileSync } from "node:fs";

const dist = "dist";

if (!existsSync(`${dist}/index.html`)) {
  console.error("dist/index.html پیدا نشد. اول vite build را اجرا کنید.");
  process.exit(1);
}

// جلوگیری از خطای 404 هنگام رفرش یا باز کردن مستقیم مسیرها در GitHub Pages
copyFileSync(`${dist}/index.html`, `${dist}/404.html`);
console.log("dist/404.html ساخته شد.");

// دامنه اختصاصی: --cname=karyab.ir
const cnameArg = process.argv.find((arg) => arg.startsWith("--cname="));
if (cnameArg) {
  const domain = cnameArg.slice("--cname=".length).trim();
  if (domain) {
    writeFileSync(`${dist}/CNAME`, `${domain}\n`);
    console.log(`dist/CNAME ساخته شد: ${domain}`);
  }
}