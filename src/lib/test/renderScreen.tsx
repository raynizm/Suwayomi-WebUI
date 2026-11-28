/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import type { ReactNode } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ApolloLink } from '@apollo/client';
import { Kind, type SelectionSetNode, type FragmentDefinitionNode } from 'graphql';
import { of } from 'rxjs';
import { Route, Routes } from 'react-router-dom';
import { VirtuosoGridMockContext, VirtuosoMockContext } from 'react-virtuoso';
import { i18n } from '@lingui/core';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { AuthManager } from '@/controllers/authentication/services/AuthManager.ts';
import { AppContext } from '@/contexts/base/AppContext.tsx';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
i18n.loadAndActivate({ locale: 'en', messages: {} });

const LISTS = ['nodes', 'genre', 'meta', 'metas', 'pages', 'filters', 'preferences', 'supportedTrackStatuses'];

// answers every field a query asks for, so the screens can be rendered without a server
const fake = (
    selections: SelectionSetNode,
    fragments: Map<string, FragmentDefinitionNode>,
    values: Record<string, unknown>,
    result: Record<string, unknown> = {},
): Record<string, unknown> => {
    selections.selections.forEach((selection) => {
        if (selection.kind !== Kind.FIELD) {
            const fragment = selection.kind === Kind.FRAGMENT_SPREAD ? fragments.get(selection.name.value)! : selection;
            if (fragment.typeCondition) {
                result.__typename = fragment.typeCondition.name.value;
            }
            fake(fragment.selectionSet, fragments, values, result);
            return;
        }

        const name = selection.name.value;
        const key = selection.alias?.value ?? name;
        if (name === '__typename') {
            return;
        }

        if (name in values) {
            result[key] = values[name];
        } else if (selection.selectionSet) {
            const child = () => fake(selection.selectionSet!, fragments, values);
            result[key] = LISTS.includes(name) ? [child()] : child();
        } else if (LISTS.includes(name)) {
            result[key] = [];
        } else if (/^(is|has|in[A-Z]|should)/.test(name) || name.endsWith('Enabled')) {
            result[key] = false;
        } else if (/(id|Id|Count|Number|Order|Read|At|Size|Port|Interval|Timeout)$/.test(name)) {
            result[key] = 1;
        } else {
            result[key] = '';
        }
    });

    return result;
};

export const renderScreen = async (
    screen: ReactNode,
    { path, url, values }: { path: string; url: string; values: Record<string, unknown> },
) => {
    AuthManager.setAuthInitialized(true);
    AuthManager.setAuthRequired(false);

    const operations: string[] = [];
    requestManager.graphQLClient.client.setLink(
        new ApolloLink((operation) => {
            const fragments = new Map<string, FragmentDefinitionNode>();
            let selections: SelectionSetNode | undefined;
            operation.query.definitions.forEach((definition) => {
                if (definition.kind === Kind.FRAGMENT_DEFINITION) {
                    fragments.set(definition.name.value, definition);
                } else if (definition.kind === Kind.OPERATION_DEFINITION) {
                    selections = definition.selectionSet;
                }
            });
            operations.push(operation.operationName!);

            return of({ data: fake(selections!, fragments, values) });
        }),
    );

    (window as any).happyDOM.setURL(`http://localhost${url}`);
    // not implemented by happy-dom
    window.HTMLCanvasElement.prototype.getContext = function getContext(this: HTMLCanvasElement) {
        // accepts every drawing call without doing anything
        return new Proxy({ canvas: this } as any, {
            get: (target, key) => target[key] ?? (() => ({ addColorStop: () => {}, width: 0 })),
            set: () => true,
        });
    } as any;
    Object.assign(document, { fonts: { check: () => true, load: async () => [], ready: Promise.resolve() } });
    const container = document.body.appendChild(document.createElement('div'));
    const root = createRoot(container);

    await act(async () => {
        // happy-dom has no layout, without these the virtualized lists render nothing
        root.render(
            <VirtuosoMockContext.Provider value={{ viewportHeight: 1000, itemHeight: 100 }}>
                <VirtuosoGridMockContext.Provider
                    value={{ viewportHeight: 1000, viewportWidth: 1000, itemHeight: 300, itemWidth: 200 }}
                >
                    <AppContext>
                        <Routes>
                            <Route path={path} element={screen} />
                        </Routes>
                    </AppContext>
                </VirtuosoGridMockContext.Provider>
            </VirtuosoMockContext.Provider>,
        );
    });
    // lets the queries and the effects they trigger finish
    for (let i = 0; i < 20; i += 1) {
        // biome-ignore lint/performance/noAwaitInLoops: the renders depend on each other
        await act(async () => {
            await new Promise((resolve) => {
                setTimeout(resolve, 10);
            });
        });
    }

    return {
        text: () => document.body.textContent ?? '',
        operations,
        unmount: async () => {
            await act(async () => root.unmount());
            container.remove();
        },
    };
};
