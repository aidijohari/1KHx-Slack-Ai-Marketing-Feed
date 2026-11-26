// AWS Lambda entry point. EventBridge Scheduler invokes it at each posting slot.
// Secrets come from SSM Parameter Store (SecureString) under SSM_PREFIX and are loaded into
// process.env before the app modules are imported, because config.js reads env at import time.
import { SSMClient, GetParametersByPathCommand } from "@aws-sdk/client-ssm";
import { writeFileSync } from "fs";

const CREDS_PATH = "/tmp/google-service-account.json";
let loaded = false;

async function loadSecrets() {
  if (loaded) return;
  const ssm = new SSMClient({});
  const prefix = process.env.SSM_PREFIX;
  let NextToken;
  do {
    const res = await ssm.send(new GetParametersByPathCommand({ Path: prefix, WithDecryption: true, NextToken }));
    for (const p of res.Parameters) {
      const key = p.Name.slice(prefix.length).replace(/^\//, "");
      if (key === "GOOGLE_SERVICE_ACCOUNT_JSON") writeFileSync(CREDS_PATH, p.Value, { mode: 0o600 });
      else process.env[key] = p.Value;
    }
    NextToken = res.NextToken;
  } while (NextToken);
  process.env.GOOGLE_APPLICATION_CREDENTIALS = CREDS_PATH;
  loaded = true;
}

export async function handler() {
  await loadSecrets();
  const { run } = await import("./index.js");
  const code = await run();
  return { exitCode: code ?? 0 };
}
