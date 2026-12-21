"use strict";

const OLD_REDDIT = "https://old.reddit.com/";
const LOGIN = `${OLD_REDDIT}login/?dest=${encodeURIComponent(OLD_REDDIT)}`;

// What to show for each answer from checkLogin() in background.js.
const VIEWS = {
  ok: ({ user }) => ({
    ok: true,
    status: user ? `Logged in as ${user}` : "Old Reddit opens fine",
    note: "Your Live Folders can load.",
  }),
  loggedOut: () => ({
    status: "Not logged in to Reddit",
    note: "Log in, then right-click your Live Folder and refresh it.",
    button: "Log in to Reddit",
    url: LOGIN,
  }),
  paused: ({ until }) => ({
    status: "Paused",
    note: `Reddit refused a request, so it's left alone until ${new Date(until).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}.`,
  }),
  unavailable: () => ({
    status: "Old Reddit didn't open",
    note: "Your Live Folders need it. Open it in a tab to see what Reddit says.",
    button: "Open old Reddit",
    url: OLD_REDDIT,
  }),
  offline: () => ({
    status: "Couldn't reach Reddit",
    note: "Check your connection, then open this again.",
  }),
};

function render({ ok, status, note, button, url }) {
  document.getElementById("dot").className = ok ? "dot ok" : "dot problem";
  document.getElementById("status").textContent = status;
  document.getElementById("note").textContent = note;
  const action = document.getElementById("action");
  action.hidden = !button;
  action.textContent = button ?? "";
  action.onclick = async () => {
    await browser.tabs.create({ url });
    window.close();
  };
}

document.getElementById("version").textContent = `v${browser.runtime.getManifest().version}`;
browser.runtime.sendMessage("checkLogin").then(result => render(VIEWS[result.state](result)));
