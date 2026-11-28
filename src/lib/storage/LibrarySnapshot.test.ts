/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { beforeEach, expect, spyOn, test } from 'bun:test';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { LibrarySnapshot } from '@/lib/storage/LibrarySnapshot.ts';
import { AuthMode } from '@/lib/graphql/generated/graphql-base.types.ts';
import { AppStorage } from '@/lib/storage/AppStorage.ts';
import { GET_MANGAS_COUNT } from '@/lib/graphql/manga/MangaQuery.ts';

const variables = { condition: { inLibrary: true } };
const data = { mangas: { __typename: 'MangaNodeList', totalCount: 7 } };

const { client } = requestManager.graphQLClient;
const cached = () => client.cache.readQuery<any>({ query: GET_MANGAS_COUNT, variables });

beforeEach(async () => {
    window.localStorage.clear();
    await client.clearStore();
});

test('puts the saved library back into an empty cache', () => {
    LibrarySnapshot.save(AuthMode.None, 'GET_MANGAS_COUNT', variables, data);

    LibrarySnapshot.restore(AuthMode.None);

    expect(cached().mangas.totalCount).toBe(7);
});

test('does not overwrite data which is already cached', () => {
    LibrarySnapshot.save(AuthMode.None, 'GET_MANGAS_COUNT', variables, data);
    client.cache.writeQuery({
        query: GET_MANGAS_COUNT,
        variables,
        data: { mangas: { __typename: 'MangaNodeList', totalCount: 8 } },
    });

    LibrarySnapshot.restore(AuthMode.None);

    expect(cached().mangas.totalCount).toBe(8);
});

test.each([AuthMode.BasicAuth, AuthMode.SimpleLogin, AuthMode.UiLogin])(
    'removes the snapshot and saves nothing for the auth mode %s',
    (authMode) => {
        LibrarySnapshot.save(AuthMode.None, 'GET_MANGAS_COUNT', variables, data);

        LibrarySnapshot.restore(authMode);
        LibrarySnapshot.save(authMode, 'GET_MANGAS_COUNT', variables, data);

        expect(cached()).toBeNull();
        expect(window.localStorage.length).toBe(0);
    },
);

test('does nothing while the auth mode is unknown', () => {
    LibrarySnapshot.save(AuthMode.None, 'GET_MANGAS_COUNT', variables, data);

    LibrarySnapshot.restore(undefined);

    expect(cached()).toBeNull();
    expect(window.localStorage.length).toBe(1);
});

test('ignores a snapshot of another server', () => {
    LibrarySnapshot.save(AuthMode.None, 'GET_MANGAS_COUNT', variables, data);
    spyOn(requestManager, 'getBaseUrl').mockReturnValue('http://other.server');

    LibrarySnapshot.restore(AuthMode.None);

    expect(cached()).toBeNull();
});

test('ignores a broken snapshot and a full storage', () => {
    spyOn(AppStorage.local, 'setItem').mockImplementation(() => {
        throw new DOMException('full', 'QuotaExceededError');
    });
    expect(() => LibrarySnapshot.save(AuthMode.None, 'GET_MANGAS_COUNT', variables, data)).not.toThrow();

    spyOn(AppStorage.local, 'getItemParsed').mockReturnValue('{broken' as any);
    expect(() => LibrarySnapshot.restore(AuthMode.None)).not.toThrow();
    expect(cached()).toBeNull();
});
