# Privacy policy

Reddit Live Folders is an extension for Zen Browser that makes subreddit feeds
work in Live Folders. It has no server of its own and the developer receives no
data from it.

## What it accesses

It asks for access to `www.reddit.com` and `old.reddit.com`, and only acts on
requests the browser itself makes for a subreddit feed
(`https://www.reddit.com/r/<subreddit>/.rss`). It sends those to the same
subreddit's page on old Reddit and reads the post titles, links and dates from
the answer. Pages you open in tabs are left alone.

The browser attaches your Reddit cookies to that request, as it does for any
Reddit page. The extension never reads your cookies or your login.

## What it stores

Nothing on disk. The last feed for each subreddit is kept in memory for reuse
and is gone when the browser closes. Zen itself saves the tabs in your Live
Folders.

## Where data goes

Only to Reddit, over HTTPS. Nothing is sent to the developer or to any third
party. There is no analytics, tracking or advertising.

## Contact

Questions or issues: open an issue at
[github.com/GalaxyXYZ888/reddit-live-folders](https://github.com/GalaxyXYZ888/reddit-live-folders/issues).
