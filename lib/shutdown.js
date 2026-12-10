// Closes every resource even if one fails; resolves to true when all closed cleanly.
export const shutdown = async ({ server, closers, log = console }) => {
  let ok = true;
  const attempt = async (name, fn) => {
    try {
      await fn();
    } catch (err) {
      ok = false;
      log.error(`Error closing ${name}:`, err.message);
    }
  };

  if (server) {
    await attempt(
      "HTTP server",
      () =>
        new Promise((resolve, reject) =>
          server.close((err) => (err ? reject(err) : resolve())),
        ),
    );
  }
  for (const [name, close] of Object.entries(closers)) {
    await attempt(name, close);
  }
  return ok;
};
