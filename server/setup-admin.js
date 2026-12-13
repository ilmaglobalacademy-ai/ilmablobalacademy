#!/usr/bin/env node
/* Creates server/.env with the admin username and a hashed password.
   Usage:  node server/setup-admin.js
   The password is never stored in plain text. */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const readline = require("readline");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
const ask = (q, hidden) => new Promise((ok) => {
  if (!hidden) return rl.question(q, ok);
  const w = rl._writeToOutput;
  rl._writeToOutput = (s) => { if (s.includes(q)) w.call(rl, s); else w.call(rl, "*"); };
  rl.question(q, (a) => { rl._writeToOutput = w; process.stdout.write("\n"); ok(a); });
});

(async () => {
  const user = (await ask("Admin username: ")).trim();
  const pass = await ask("Admin password: ", true);
  const again = await ask("Repeat password: ", true);
  rl.close();
  if (!user || pass.length < 8) return console.error("Username required and password must be at least 8 characters.");
  if (pass !== again) return console.error("Passwords do not match.");
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pass, salt, 64).toString("hex");
  const file = path.join(__dirname, ".env");
  let env = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "PORT=3077\nBASE_RAISED=1000000\nBASE_DONORS=1\n";
  env = env.replace(/^ADMIN_(USER|PASS_HASH)=.*\n?/gm, "");
  env += `ADMIN_USER=${user}\nADMIN_PASS_HASH=scrypt$${salt.toString("hex")}$${hash}\n`;
  fs.writeFileSync(file, env, { mode: 0o600 });
  console.log("Saved to server/.env. Restart the server: systemctl restart ilma-api");
})();
