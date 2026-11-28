/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { expect, test } from 'bun:test';
import { renderScreen } from '@/lib/test/renderScreen.tsx';
import { Manga } from '@/views/manga/screens/Manga.tsx';

test('shows the manga with its chapters', async () => {
    const screen = await renderScreen(<Manga />, {
        path: '/manga/:id',
        url: '/manga/1',
        values: { title: 'Fake Manga', name: 'Fake Chapter', authMode: 'NONE', status: 'ONGOING' },
    });

    expect(screen.text()).toContain('Fake Manga');
    expect(screen.text()).toContain('Fake Chapter');
    await screen.unmount();
});
