"use strict";

/** Reads the posts out of an old Reddit listing page. */
function parseListing(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const posts = [];
  for (const el of doc.querySelectorAll('.thing[data-fullname^="t3_"]')) {
    if (el.dataset.promoted === "true" || el.classList.contains("promoted")) {
      continue;
    }
    const title = el.querySelector("a.title")?.textContent.trim();
    const timestamp = Number(el.dataset.timestamp);
    const permalink = el.dataset.permalink;
    if (title && timestamp > 0 && permalink?.startsWith("/r/")) {
      posts.push({
        id: el.dataset.fullname,
        title,
        url: `https://www.reddit.com${permalink}`,
        date: new Date(timestamp),
      });
    }
  }
  return posts;
}

/** The username in the page header, or undefined when it isn't there. */
function parseUser(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.querySelector('#header .user > a[href*="/user/"]')?.textContent.trim();
}

/** Builds an RSS 2.0 document. The DOM does the escaping. */
function buildRss(subreddit, posts) {
  const doc = document.implementation.createDocument(null, "rss");
  doc.documentElement.setAttribute("version", "2.0");
  const add = (parent, name, text) => {
    const el = parent.appendChild(doc.createElement(name));
    if (text !== undefined) {
      // Control characters are not allowed in XML, even escaped.
      el.textContent = text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "");
    }
    return el;
  };

  const channel = add(doc.documentElement, "channel");
  add(channel, "title", `r/${subreddit}`);
  add(channel, "link", `https://www.reddit.com/r/${subreddit}/`);
  add(channel, "description", `New posts in r/${subreddit}`);
  for (const post of posts) {
    const item = add(channel, "item");
    add(item, "title", post.title);
    add(item, "link", post.url);
    add(item, "guid", post.id).setAttribute("isPermaLink", "false");
    add(item, "pubDate", post.date.toUTCString());
  }
  return new XMLSerializer().serializeToString(doc);
}
