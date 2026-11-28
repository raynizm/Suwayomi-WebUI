# Suwayomi-WebUI

This is the repository of the default client of [Suwayomi-Server](https://github.com/Suwayomi/Suwayomi-Server).

The server has this web app bundled by default and is able to automatically update to the latest versions.
Thus, there is no need to manually download any builds unless you want to host the app yourself instead of having it hosted by the Suwayomi-Server.

## Features

- Library management
  - Library page - manga management
    - Filter/Sort/Search your manga
    - Use categories to categorize your manga
    - Select manga in your library and perform actions (e.g. download, change categories, mark as read, ...) on one or multiple manga
  - Manga page - chapter management
    - Filter/Sort the chapter list
    - Select chapters and perform actions (e.g. download, bookmark, mark as read, ...) on one or multiple manga
  - Select a range of manga/chapters by using shift + left click or long press
  - Overview of duplicated manga in your library (settings > library)
- Reader
  - Desktop and Mobile UI
  - Default settings per reading mode
  - Settings per manga
  - Reading modes (Single/Double Page, Continuous Vertical/Horizontal, Webtoon)
  - Page scale modes (limit by width/height/screen, scale small pages, custom reader width)
  - Image filters
  - Customizable keybinds
  - Auto scrolling
  - Infinite chapter scrolling
  - Option to ignore duplicated chapters while reading
  - Option to automatically download next chapters while reading
  - Option to automatically delete downloaded chapters after reading them
  - ...
- Download queue
- Reading history (**rudimentary**)
- Settings per device (e.g. different reader settings for pc, phone and tablet)
- Sources
  - Migration of manga between sources
  - Hide in library manga while browsing sources
  - Save source searches to easily reuse them
  - Duplication check when adding a new manga to your library
  - Quick add/remove a manga to your library in the source browse (hover with mouse on pc or long press on touch devices)
- App updates
  - Inform about available WebUI and Server updates
  - Inform about successful WebUI and Server updates since the last time the app was used
- Themes
  - Use predefined themes
  - Create your own themes
  - Dynamic theme on manga pages

## Preview

An ongoing changelog of all relevant changes since the last stable release can be found [here](https://github.com/Suwayomi/Suwayomi-WebUI/blob/master/CHANGELOG.md)

To use the preview version you can select the PREVIEW channel in the settings of your Suwayomi-Server.
The server is then able to download and also keep the version automatically up-to-date.

Keep in mind that the preview version might need a newer version than the stable server.
In case your server is outdated, it will automatically downgrade to the latest compatible WebUI version.

Minified builds of WebUI can be found here [Suwayomi-WebUI-preview](https://github.com/Suwayomi/Suwayomi-WebUI-preview).

Additionally, there is an online build of the WebUI preview version that is available [here](https://suwayomi-webui-preview.github.io/).
_Make sure to set your Suwayomi-Server hostname in Settings or you'll get infinite loading._ Also note that its the **latest** revision of WebUI and might not work correctly if you connect to a stable build of Suwayomi-Server.

## Building

Install [Bun](https://bun.com) (see `packageManager` in `package.json` for the version). [Vite](https://vite.dev) builds the app.

| Command           | What it does                                                                            |
| ----------------- | --------------------------------------------------------------------------------------- |
| `bun run dev`     | Runs the app in development mode on [http://localhost:3000](http://localhost:3000)      |
| `bun run preview` | Runs a local preview of the production build                                            |
| `bun run build`   | Creates the [production build](https://vite.dev/guide/build.html) in the `build` folder |
| `bun run test`    | Runs the tests                                                                          |
| `bun run lint`    | Checks the code with Biome                                                              |
| `bun run format`  | Formats the code with Biome                                                             |
| `bun run tsc`     | Checks the types                                                                        |

These commands install the dependencies or expect them to be installed with `bun install`. The development server
connects to the server set in `.env`, which has to allow its origin (`server.corsAllowedOrigins`).

## Contributing

Everything from [where should I start](https://github.com/Suwayomi/Suwayomi-Server/blob/master/CONTRIBUTING.md#where-should-i-start)
in Suwayomi-Server applies here.

### Project structure

| Folder                      | Content                       |
| --------------------------- | ----------------------------- |
| `src/models/<feature>`      | Types and constants           |
| `src/views/<feature>`       | Components and screens        |
| `src/controllers/<feature>` | Services, hooks and stores    |
| `src/lib`                   | Server requests and libraries |

`utils`, `contexts`, `workers` and `hoc` are grouped by feature as well.

### Coding style guide

**Note:** Some of the below are new, refactor the code to match the style guide where you see inconsistency.

- Don't use relative imports.
- All styling must be applied with the MUI system (`sx` or `styled`).
- Only use the `style` prop for highly dynamic styling.
- Any new or changed string that might be shown to the user has to use the Lingui macros.

### WebUI to [Server](https://github.com/Suwayomi/Suwayomi-Server) mapping

For the server to be able to automatically download the latest compatible WebUI version, the
[version to server version mapping file](versionToServerVersionMapping.json) has to be provided.

The order of the version mapping is important and has to be sorted by latest WebUI version to the oldest version.
The latest version will always be `PREVIEW`.

Update it when:

- changes get added that require a new minimum server version
  - **update:** the mapped server version for the `PREVIEW` version
- releasing a new version
  - **update:** in case the minimum server version has
    - not changed: the latest WebUI version mapping that is not the `PREVIEW` version has to be updated
    - changed: add a new entry below the `PREVIEW` version with the mapped server version from `PREVIEW`

## License

    Copyright (C) Contributors to the Suwayomi project

    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at http://mozilla.org/MPL/2.0/.
