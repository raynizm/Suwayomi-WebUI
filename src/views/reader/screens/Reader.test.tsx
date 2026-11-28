/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { expect, spyOn, test } from 'bun:test';
import { renderScreen } from '@/lib/test/renderScreen.tsx';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { Reader } from '@/views/reader/screens/Reader.tsx';

test('shows the pages of the opened chapter', async () => {
    // happy-dom does not load images
    spyOn(requestManager, 'requestImage').mockImplementation(async (url) => ({
        response: Promise.resolve(url),
        cleanup: () => {},
        abortRequest: () => {},
        fromCache: false,
    }));

    const screen = await renderScreen(<Reader />, {
        path: '/manga/:mangaId/chapter/:chapterSourceOrder',
        url: '/manga/1/chapter/1',
        values: { pages: ['/page/1.jpg'], pageCount: 1, lastPageRead: 0, authMode: 'NONE', status: 'ONGOING' },
    });

    expect(screen.operations).toContain('GET_CHAPTER_PAGES_FETCH');
    expect(document.querySelector('img[src*="/page/1.jpg"]')).not.toBeNull();
    await screen.unmount();
});
