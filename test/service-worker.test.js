const { readFileSync } = require("node:fs");
const path = require("node:path");
const { runInNewContext } = require("node:vm");

const source = readFileSync(
  path.join(__dirname, "../site/service-worker.js"),
  "utf8",
).replace("__PWA_PROJECT_BASE__", "/gallery/");

function createWorker() {
  const cache = { put: jest.fn().mockResolvedValue(undefined) };
  const caches = {
    match: jest.fn().mockResolvedValue(undefined),
    open: jest.fn().mockResolvedValue(cache),
  };
  const fetch = jest.fn();
  const listeners = {};
  runInNewContext(source, {
    __PWA_API_APP_SHELL__: [],
    URL,
    caches,
    fetch,
    self: {
      location: { origin: "https://example.com" },
      addEventListener: (name, listener) => (listeners[name] = listener),
    },
  });
  return {
    fetch,
    cache,
    caches,
    dispatch(destination, headers = new Map()) {
      const respondWith = jest.fn();
      listeners.fetch({
        request: {
          url: "https://example.com/gallery/resource",
          method: "GET",
          destination,
          headers,
        },
        respondWith,
      });
      return respondWith.mock.calls[0]?.[0];
    },
  };
}

test.each(["document", "image"])(
  "serves a successful %s response when cache writes fail",
  async (destination) => {
    const worker = createWorker();
    const response = {
      ok: true,
      status: 200,
      clone: jest.fn(() => ({})),
    };
    worker.fetch.mockResolvedValue(response);
    worker.cache.put.mockRejectedValue(new Error("Quota exceeded"));

    await expect(worker.dispatch(destination)).resolves.toBe(response);
    expect(worker.cache.put).toHaveBeenCalled();
  },
);

test("fetches an image when the cache cannot be read", async () => {
  const worker = createWorker();
  const response = { ok: false, status: 404 };
  worker.caches.match.mockRejectedValue(new Error("Cache unavailable"));
  worker.fetch.mockResolvedValue(response);

  await expect(worker.dispatch("image")).resolves.toBe(response);
});

test("leaves byte-range requests to the browser", () => {
  const worker = createWorker();
  worker.caches.match.mockResolvedValue({ status: 200 });
  const headers = new Map([["range", "bytes=0-99"]]);
  expect(worker.dispatch("image", headers)).toBeUndefined();
  expect(worker.caches.match).not.toHaveBeenCalled();
});

test("continues serving cached pages during network failures", async () => {
  const worker = createWorker();
  const cachedResponse = { status: 200 };
  worker.fetch.mockRejectedValue(new Error("Offline"));
  worker.caches.match.mockResolvedValue(cachedResponse);

  await expect(worker.dispatch("document")).resolves.toBe(cachedResponse);
});
