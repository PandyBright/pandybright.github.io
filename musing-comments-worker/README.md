# Musing comments

This Worker serves `/api/musing-comments?essay=<slug>` and uses its own D1 database. The pages pass their essay slug to scope listing, replies, stars, and moderation to that essay. The guestbook and visitor map continue to use their existing Worker and D1 database. The discussion implementation is shared in `guestbook-worker/discussion.mjs`.

```sh
npx wrangler d1 execute pandybright-musing-comments --remote --file=schema.sql
npx wrangler deploy
```

Set `OWNER_DEVICE_HASH` to the fingerprint already used for the owner's guestbook browser. The browser uses the same pairing and a separate anonymous voter key for musing comments. The rate limiter stores short-lived salted tokens. The comment records contain only message text, approximate location, time, and discussion metadata.

The optional Pages project can serve the API through its `pages.dev` address. Deploy the contents of `pages/` and add a service binding called `MUSING_COMMENTS` pointing to the comments Worker.
