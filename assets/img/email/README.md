# Email-signature images: permanent URLs

These files are linked by absolute URL from email signatures that are already
sent and sitting in people's inboxes:

- https://www.flextram.com/assets/img/email/flextram-x-orange.png
  (black X on orange, 160x160, shown at 40px; same mark as the LinkedIn profile)
- https://www.flextram.com/assets/img/email/flextram-logo-signature.png
  (black wordmark on solid white, 320x65, shown at 160px wide; white so it stays
  readable in dark-mode mail clients)

**Never rename, move, re-encode to another format, or add a hash or version to
these filenames.** A changed URL breaks the image in every signature and every
email already sent. To update an image, overwrite the file at the same path
(email clients and Google's image proxy cache it, so a change can take days to
show).

The site has no build step: files are served exactly as committed, by GitHub
Pages, with no hotlink protection or login, so Gmail's image proxy and other
mail clients can fetch them. Keep it that way: don't add these to any image
optimisation or WebP pass.

Sources: `_source_files/flextram-x-orange-400.png` (X mark) and
`assets/img/logo_black_new.png` (wordmark). Made 2026-11-30.
