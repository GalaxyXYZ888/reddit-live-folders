# Reddit Live Folders (Zen Browser extension)

Makes subreddit feeds work again in Zen's Live Folders. Reddit switched off its
RSS feeds in November 2026, so a Live Folder pointing at
`https://www.reddit.com/r/<subreddit>/.rss` now only shows an error. With this
installed, the same address works again.

When Zen asks for the feed, the extension sends that request to
`old.reddit.com/r/<subreddit>/new/` instead and turns the page into RSS on the
way back. Zen attaches your own Reddit login to it. There is no server, no API
key, and nothing is saved to disk.

Click the extension's icon to check that you're logged in to Reddit and that old
Reddit opens for you. If you aren't, there's a button to log in.

Not affiliated with Reddit or Zen.

## Install

1. Download the latest `.xpi` from the
   [Releases page](https://github.com/GalaxyXYZ888/reddit-live-folders/releases/latest).
2. Open it in Zen (click the download, or drag it into a Zen window) and click **Add**
   when prompted. It's signed and permanent.
3. Click its icon to check your Reddit login. Zen puts new icons in the extensions
   menu, where you can pin it to the toolbar.

## Adding a subreddit

1. Create an RSS Live Folder in Zen with `https://www.reddit.com/r/<subreddit>/.rss`.
2. Rename it, since Zen can't read the feed's title and calls it "New Folder".
3. Right-click it and set the fetch interval. 8 hours is plenty for a quiet
   subreddit, and keeps the load on Reddit low.

If the folder's workspace uses a container, log in to Reddit in that container.
The icon's check only covers the default one.

## When something goes wrong

Zen shows an error on the folder and keeps the tabs it already has. The usual
cause is being logged out, so click the extension's icon first. After logging in,
right-click the folder and refresh it. The exact reason is in the Browser Console
(Ctrl+Shift+J).

After Reddit refuses a request (403 or 429), the extension leaves it alone for 6
hours, or until Zen restarts.

## Known limitations

- **Your own account.** The requests are made with your Reddit login, and
  Reddit's terms restrict automated access. Light use is unlikely to be
  noticed, but the risk isn't zero.
- **Old Reddit only.** Reddit limits old Reddit to accounts that have used it
  recently. If it goes away, this stops working.
- **Newest 25 posts**, one page per refresh. Refreshing again within 30 minutes
  reuses the last result.
- **Subreddits only**, not users, searches, or comment threads.
- **Zen only.** Other RSS readers can't use these feeds.

## Developing

Working on the source directly, rather than installing a release build?

1. Open Zen, go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and select `manifest.json` from this folder.
3. It unloads on restart, and on any file change you'll need to click **Reload**
   there to pick it up.

Releases are built by zipping this folder
(`git archive -o reddit-live-folders-v1.0.0.zip HEAD`) and submitting it to
[addons.mozilla.org](https://addons.mozilla.org/developers/) as an **unlisted** add-on (free, a
few minutes, no public listing), then attaching the signed `.xpi` it gives back to a GitHub
release.

## Files

- `manifest.json`: extension manifest (MV2, for blocking `webRequest`)
- `icons/`: extension icon
- `background.js`: catches Zen's feed requests, redirects them to old Reddit, swaps the response, handles the 30-minute reuse and the pause after a refusal. Also does the login check
- `popup.html`/`popup.js`: shows the login check, with a button to log in
- `feed.js`: reads the posts out of the old Reddit page and builds the RSS. If Reddit changes its markup, fix the selectors in `parseListing`
