/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { expect, test } from 'bun:test';
import { querySearchManga } from '@/utils/library/LibrarySearch.utils.ts';

const manga = {
    title: 'Title',
    genre: ['Action'],
    description: '',
    artist: '',
    author: '',
    sourceId: '1998944621602463790',
    source: { id: '1998944621602463790', displayName: 'Local' },
} as any;

test('finds a manga by its whole source id only', () => {
    expect(querySearchManga('99', manga)).toBe(false);
    expect(querySearchManga('1998944621602463790', manga)).toBe(true);
});

test('finds a manga by a part of its title or source name', () => {
    expect(querySearchManga('itl', manga)).toBe(true);
    expect(querySearchManga('loc', manga)).toBe(true);
});
