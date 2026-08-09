# storysaver
An extension for Firefox browser. Allows to save stories from vk.ru, using page activity. Also, you can save stories anonymously.
Available at: [vk.ru](https://vk.ru/savestories) | [Telegram](https://t.me/SaveStories) | [Firefox Store](https://addons.mozilla.org/ru/firefox/addon/savestories/?src=readme)

## Building

Firefox and Chrome are built from the same `main` branch. Shared manifest values live in
`manifests/base.json`; browser-specific permissions and background configuration live in
`manifests/firefox.json` and `manifests/chrome.json`.

Run one of:

```sh
./scripts/build-firefox.sh
./scripts/build-chrome.sh
./scripts/build-all.sh
```

Builds are written to the sibling `builds` directory as unpacked browser directories and
versioned ZIP archives. Set `STORYSAVER_BUILD_DIR` to override the output directory.
