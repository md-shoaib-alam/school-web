import * as Sentry from "@sentry/nextjs";

const targets = [/^\/api(?:\/|$)/];
const api = process.env.NEXT_PUBLIC_API_URL;
if (api && /^https?:\/\//.test(api)) {
  const origin = new URL(api).origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  targets.push(new RegExp("^" + origin + "/api(?:/|$)"));
}

if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 0.1,
    tracePropagationTargets: targets,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
