// Builds src/lib/demo/schema.ts (columns, foreign keys, simple defaults) from supabase/migrations.
// The demo mode uses it to resolve embeds like `couples(couple_members(...))` and to fill defaults.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "supabase/migrations");
const tables = {};

function parseDefault(raw, type) {
  if (!raw) return null;
  const value = raw.trim().replace(/,$/, "");
  if (/now\(\)/.test(value)) return "$now";
  if (/gen_random_uuid/.test(value)) return "$uuid";
  if (/^'\{\}'::jsonb$/.test(value)) return {};
  if (/^'\{\}'$/.test(value) || (/\{\}/.test(value) && /\[\]$/.test(type))) return [];
  if (/^'.*'(::[a-z_]+)?$/.test(value)) return value.replace(/::[a-z_]+$/, "").slice(1, -1);
  if (/^(true|false)$/i.test(value)) return value.toLowerCase() === "true";
  if (/^-?\d+$/.test(value)) return Number(value);
  return null;
}

function addColumn(table, name, type, rest) {
  tables[table] ??= {};
  const ref = rest.match(/references (?:public\.|auth\.)?([a-z_]+)/i)?.[1] ?? null;
  const def = rest.match(/default\s+(.+?)(?=\s+not null|\s+check|\s+references|\s+unique|\s+primary|$)/i)?.[1];
  tables[table][name] = { ref, def: parseDefault(def, type) };
}

for (const file of fs.readdirSync(dir).sort()) {
  const sql = fs.readFileSync(path.join(dir, file), "utf8");

  for (const match of sql.matchAll(/create table (?:if not exists )?(?:public\.)?([a-z_]+)\s*\(([\s\S]*?)\n\);/gi)) {
    tables[match[1]] ??= {};
    for (const line of match[2].split("\n")) {
      const column = line.trim().replace(/,$/, "").match(/^([a-z_]+)\s+([a-z_.[\]]+)(.*)$/i);
      if (!column || /^(primary|unique|constraint|check|foreign|exclude)$/i.test(column[1])) continue;
      addColumn(match[1], column[1], column[2], column[3]);
    }
  }

  for (const match of sql.matchAll(/alter table (?:if exists )?(?:only )?(?:public\.)?([a-z_]+)([\s\S]*?);/gi)) {
    for (const add of match[2].matchAll(/add column (?:if not exists )?([a-z_]+)\s+([a-z_.[\]]+)([^,;]*)/gi)) {
      addColumn(match[1], add[1], add[2], add[3]);
    }
    for (const drop of match[2].matchAll(/drop column (?:if exists )?([a-z_]+)/gi)) {
      delete tables[match[1]]?.[drop[1]];
    }
  }
}

const body = `// Generated from supabase/migrations by scripts/generate-demo-schema.mjs. Do not edit.
// Only used by the local demo mode.
export type DemoColumn = { ref: string | null; def: unknown };

export const DEMO_SCHEMA: Record<string, Record<string, DemoColumn>> = ${JSON.stringify(tables, null, 1)};
`;

fs.writeFileSync(path.join(root, "src/lib/demo/schema.ts"), body);
console.log(`demo schema: ${Object.keys(tables).length} tables`);
