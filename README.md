# local-photo-receiver

A ~40-line Node.js HTTP receiver we used once to move resized photos from a browser on another computer onto a Windows PC.

- Token in the URL path, binds to `127.0.0.1:3197` only
- Body limit 8 MB, filename sanitizing, `POST /<token>/meta` writes `manifest.json`
- Files are saved under `<saveDir>/<x-path>/<x-name>.jpg`

```
node receiver.cjs <token-16+chars> [saveDir]
```

Stop it when you are done. MIT — DECO IN HOME Co., Ltd.
