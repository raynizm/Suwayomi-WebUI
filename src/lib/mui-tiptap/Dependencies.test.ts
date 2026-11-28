/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { expect, test } from 'bun:test';

// a second copy breaks the editor in the browser, since the classes of the copies do not match
test('installs a single copy of every ProseMirror package', async () => {
    const lock = await Bun.file(`${import.meta.dir}/../../../bun.lock`).text();

    const versions = new Map<string, Set<string>>();
    [...lock.matchAll(/\["(prosemirror-[a-z-]+)@([0-9.]+)"/g)].forEach(([, name, version]) =>
        versions.set(name, (versions.get(name) ?? new Set()).add(version)),
    );

    expect(versions.size).toBeGreaterThan(0);
    expect([...versions].filter(([, found]) => found.size > 1).map(([name]) => name)).toEqual([]);
});
