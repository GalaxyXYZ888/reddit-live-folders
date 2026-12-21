"use strict";

// Zen's Live Folders still ask for https://www.reddit.com/r/<sub>/.rss, which
// Reddit retired. Send that request to the old Reddit listing instead (Zen
// attaches the login cookies itself) and turn the page into RSS on the way back.

const FEED_PATH = /^\/r\/([A-Za-z0-9_+]+)(?:\/new)?\/?\.rss$/;
const MINUTE = 60 * 1000;
const MIN_INTERVAL = 30 * MINUTE; // Repeat requests inside this reuse the last feed.
const BACKOFF = 6 * 60 * MINUTE; // Leave Reddit alone this long after a refusal.

const CHECK_PAGE = "https://old.reddit.com/r/zen_browser/new/";

const pending = new Map(); // requestId -> subreddit
const lastFeeds = new Map(); // subreddit -> { rss, time }
let blockedUntil = 0;

function pauseIfRefused(statusCode) {
  if (statusCode === 403 || statusCode === 429) {
    blockedUntil = Date.now() + BACKOFF;
  }
}

/** Swaps the response body for whatever `transform` returns. */
function replaceBody(requestId, transform) {
  const filter = browser.webRequest.filterResponseData(requestId);
  const decoder = new TextDecoder();
  let body = "";
  filter.ondata = event => {
    body += decoder.decode(event.data, { stream: true });
  };
  filter.onstop = () => {
    let output = "<error/>"; // Not a feed, so Zen shows an error and keeps the tabs.
    try {
      output = transform(body + decoder.decode());
    } catch (error) {
      console.error("Reddit Live Folders:", error);
    }
    filter.write(new TextEncoder().encode(output));
    filter.close();
  };
}

function onFeedRequest({ requestId, tabId, type, url }) {
  // Zen's own fetches have no tab. Leave normal browsing alone.
  const subreddit = new URL(url).pathname.match(FEED_PATH)?.[1];
  if (tabId !== -1 || type !== "other" || !subreddit) {
    return {};
  }

  if (Date.now() < blockedUntil) {
    console.warn(`Reddit Live Folders: paused until ${new Date(blockedUntil).toLocaleString()}`);
    return { cancel: true };
  }

  const last = lastFeeds.get(subreddit.toLowerCase());
  if (last && Date.now() - last.time < MIN_INTERVAL) {
    replaceBody(requestId, () => last.rss);
    return {};
  }

  pending.set(requestId, subreddit);
  return { redirectUrl: `https://old.reddit.com/r/${subreddit}/new/` };
}

function onListingResponse({ requestId, statusCode }) {
  const subreddit = pending.get(requestId);
  if (!subreddit) {
    return {};
  }

  if (statusCode !== 200) {
    pauseIfRefused(statusCode);
    // A redirect here is almost always the login page.
    console.warn(
      `Reddit Live Folders: r/${subreddit} answered ${statusCode}. ` +
        `Check that https://old.reddit.com/r/${subreddit}/new/ opens while logged in.`
    );
    return { cancel: true };
  }

  replaceBody(requestId, html => {
    const posts = parseListing(html);
    if (!posts.length) {
      throw new Error(`no posts found on the r/${subreddit} page`);
    }
    const rss = buildRss(subreddit, posts);
    lastFeeds.set(subreddit.toLowerCase(), { rss, time: Date.now() });
    return rss;
  });
  return {};
}

/** For the popup: loads the kind of page the feeds use and reports what came back. */
async function checkLogin() {
  if (Date.now() < blockedUntil) {
    return { state: "paused", until: blockedUntil };
  }
  try {
    const response = await fetch(CHECK_PAGE, {
      cache: "no-store",
      credentials: "include",
      signal: AbortSignal.timeout(15000),
    });
    const { hostname, pathname } = new URL(response.url);
    if (/^\/login\/?$/.test(pathname)) {
      return { state: "loggedOut" };
    }
    pauseIfRefused(response.status);
    if (Date.now() < blockedUntil) {
      return { state: "paused", until: blockedUntil };
    }
    const html = await response.text();
    if (!response.ok || hostname !== "old.reddit.com" || !parseListing(html).length) {
      return { state: "unavailable" };
    }
    return { state: "ok", user: parseUser(html) };
  } catch (error) {
    console.warn("Reddit Live Folders:", error);
    return { state: "offline" };
  }
}

const forget = ({ requestId }) => pending.delete(requestId);
const feeds = { urls: ["https://www.reddit.com/r/*"] };
const listings = { urls: ["https://old.reddit.com/r/*"] };

browser.webRequest.onBeforeRequest.addListener(onFeedRequest, feeds, ["blocking"]);
browser.webRequest.onHeadersReceived.addListener(onListingResponse, listings, ["blocking"]);
browser.webRequest.onCompleted.addListener(forget, listings);
browser.webRequest.onErrorOccurred.addListener(forget, {
  urls: ["https://www.reddit.com/*", "https://old.reddit.com/*"],
});

browser.runtime.onMessage.addListener(message => (message === "checkLogin" ? checkLogin() : undefined));
