import { readFileSync } from "node:fs";

const envText = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
for (const line of envText.split("\n")) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) process.env[m[1]] = m[2];
}

const { qwenProvider } = await import("../lib/ai/qwen-provider");

console.log("== TEST clarify ==");
const q1 = await qwenProvider.clarify(
  "Aplikasi booking lapangan futsal dengan login pelanggan dan jadwal yang dikelola admin",
  [],
);
console.log(JSON.stringify(q1, null, 2));

console.log("== TEST generatePrd ==");
const toggles = {
  hasLogin: true,
  hasPersonalData: true,
  hasPayments: false,
  hasFileUploads: false,
  hasRoles: true,
};
const prd = await qwenProvider.generatePrd(
  "Aplikasi booking lapangan futsal dengan login pelanggan dan jadwal yang dikelola admin",
  ["pelanggan futsal dan admin lapangan", "booking slot lapangan secara online", "belum ada"],
  toggles,
);
console.log("title:", prd.title);
console.log("FR count:", prd.functionalRequirements.length);
console.log("FR ids:", prd.functionalRequirements.map((f) => f.id).join(", "));
console.log("security[0]:", prd.nonFunctional.security[0]?.slice(0, 160));
console.log("privacy:", prd.nonFunctional.privacy.slice(0, 160));
console.log("openQuestions:", prd.openQuestions.length);
console.log("demoMode:", prd.demoMode);
