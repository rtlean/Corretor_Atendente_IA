#!/usr/bin/env node
/**
 * Sanitiza export do n8n removendo:
 * - pinData
 * - credenciais (id/name)
 * - apikey / tokens em pinData e payloads
 * - urls internas em pinData
 *
 * Uso:
 *   node scripts/sanitize-workflow.js input.json output.json
 */

const fs = require("fs");

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function scrubValue(v) {
  if (typeof v !== "string") return v;

  // mascara apikeys / tokens comuns
  v = v.replace(/[A-F0-9]{8,}-[A-F0-9]{4,}-[A-F0-9]{4,}-[A-F0-9]{4,}-[A-F0-9]{12,}/gi, "<REDACTED_KEY>");
  v = v.replace(/(apikey|api_key|authorization|bearer|token)["']?\s*[:=]\s*["'][^"']+["']/gi, '$1:"<REDACTED>"');
  v = v.replace(/https?:\/\/[^\s"']+/g, (m) => {
    // mantém urls genéricas, mas troca host se parecer privado/interno
    try {
      const u = new URL(m);
      // heurística simples
      if (/(cloudfy\.cloud|internal|localhost|127\.0\.0\.1)/i.test(u.hostname)) {
        return `${u.protocol}//<REDACTED_HOST>${u.pathname}`;
      }
      return m;
    } catch (_) {
      return m;
    }
  });

  // base64 gigante (mídia)
  if (v.length > 2000 && /^[A-Za-z0-9+/=]+$/.test(v)) {
    return "<REDACTED_BASE64>";
  }

  return v;
}

function walk(o) {
  if (Array.isArray(o)) {
    return o.map(walk);
  }
  if (o && typeof o === "object") {
    for (const k of Object.keys(o)) {
      const v = o[k];

      // remove pinData inteiro
      if (k === "pinData") {
        delete o[k];
        continue;
      }

      // remove ids/names de credenciais (mantém a estrutura do node)
      if (k === "credentials" && v && typeof v === "object") {
        for (const credKey of Object.keys(v)) {
          if (v[credKey] && typeof v[credKey] === "object") {
            v[credKey].id = "<CREDENTIAL_ID>";
            v[credKey].name = "<CREDENTIAL_NAME>";
          }
        }
        continue;
      }

      if (typeof v === "string") {
        o[k] = scrubValue(v);
      } else {
        o[k] = walk(v);
      }
    }
  }
  return o;
}

function main() {
  const [,, inputPath, outputPath] = process.argv;
  if (!inputPath || !outputPath) {
    console.error("Uso: node scripts/sanitize-workflow.js input.json output.json");
    process.exit(1);
  }

  const raw = fs.readFileSync(inputPath, "utf8");
  const json = JSON.parse(raw);

  const cleaned = walk(deepClone(json));

  // também remove meta.instanceId (opcional)
  if (cleaned.meta && cleaned.meta.instanceId) cleaned.meta.instanceId = "<INSTANCE_ID>";

  fs.writeFileSync(outputPath, JSON.stringify(cleaned, null, 2), "utf8");
  console.log("OK ->", outputPath);
}

main();
