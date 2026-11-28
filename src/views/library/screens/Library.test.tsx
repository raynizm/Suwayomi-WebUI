/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { expect, test } from 'bun:test';
import { renderScreen } from '@/lib/test/renderScreen.tsx';
import { Library } from '@/views/library/screens/Library.tsx';

test('shows the manga of the library', async () => {
    const screen = await renderScreen(<Library />, {
        path: '/library',
        url: '/library',
        values: { title: 'Fake Manga', authMode: 'NONE' },
    });

    expect(screen.text()).toContain('Fake Manga');
    await screen.unmount();
});
