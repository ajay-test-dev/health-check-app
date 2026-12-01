// Health ki info ek jagah, taaki page, API aur test teeno isse use karein.
export function getHealth() {
  return {
    status: 'ok',
    // Jenkins build number yahan aata hai (Docker build-arg se), local pe 'dev'
    version: process.env.APP_VERSION || 'dev',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}
