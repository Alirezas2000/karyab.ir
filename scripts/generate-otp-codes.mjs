import { mkdirSync, writeFileSync } from "node:fs";

// همه کدهای چهاررقمی ۱۰۰۰ تا ۹۹۹۹ (در حالت دمو همگی معتبرند)
const codes = [];
for (let code = 1000; code <= 9999; code += 1) codes.push(code);

mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/otp-codes.json", JSON.stringify(codes));
console.log(`src/data/otp-codes.json created with ${codes.length} codes`);