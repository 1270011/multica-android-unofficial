// @vitest-environment node
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const LOCALES_ROOT = path.resolve(__dirname, "../../locales");

function readLocale(locale: string): [string, unknown][] {
  return fs
    .readdirSync(path.join(LOCALES_ROOT, locale))
    .filter((file) => file.endsWith(".json"))
    .map((file): [string, unknown] => [
      file,
      JSON.parse(
        fs.readFileSync(path.join(LOCALES_ROOT, locale, file), "utf8"),
      ),
    ]);
}

function flattenEntries(
  value: unknown,
  prefix = "",
): Map<string, string> {
  const entries = new Map<string, string>();
  if (typeof value === "string") {
    entries.set(prefix, value);
    return entries;
  }
  if (typeof value !== "object" || value === null) {
    return entries;
  }
  for (const [key, child] of Object.entries(value)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    for (const [k, v] of flattenEntries(child, nextKey)) entries.set(k, v);
  }
  return entries;
}

function placeholdersOf(text: string): string[] {
  return [...new Set([...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]!))].sort();
}

describe("mobile i18n resources", () => {
  it("has an English resource for every supported namespace and locale", () => {
    const enNamespaces = fs
      .readdirSync(path.join(LOCALES_ROOT, "en"))
      .filter((file) => file.endsWith(".json"))
      .sort();
    for (const locale of ["zh-Hans", "de", "zh-Hant"]) {
      const namespaces = fs
        .readdirSync(path.join(LOCALES_ROOT, locale))
        .filter((file) => file.endsWith(".json"))
        .sort();
      expect(namespaces, locale).toEqual(enNamespaces);
    }
  });


  it.each(["zh-Hans", "de", "zh-Hant"])("keeps %s keys aligned with English", (locale) => {
    const enResources = readLocale("en");
    const zhResources = new Map(readLocale(locale));


    for (const [namespace, value] of enResources) {
      const zhValue = zhResources.get(namespace);
      expect(zhValue, `missing zh-Hans namespace: ${namespace}`).toBeDefined();
      const enKeys = flattenEntries(value);
      const zhKeys = flattenEntries(zhValue);
      // i18next plural rules use `_one` / `_other`; Chinese has only `_other`,
      // German may add `_one` where English only ships `_other`.
      const missing = [...enKeys.keys()].filter((key) => {
        if (zhKeys.has(key)) return false;
        if (key.endsWith("_one") && zhKeys.has(`${key.slice(0, -4)}_other`)) {
          return false;
        }
        return true;
      });
      expect(
        missing,
        `missing zh-Hans keys in ${namespace}`,
      ).toEqual([]);
      expect(
        [...zhKeys.keys()].filter((key) => {
          if (enKeys.has(key)) return false;
          if (key.endsWith("_one") && enKeys.has(`${key.slice(0, -4)}_other`)) {
            return false;
          }
          return true;
        }),
        `extra ${locale} keys in ${namespace}`,
      ).toEqual([]);
    }
  });
});
