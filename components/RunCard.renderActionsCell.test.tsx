// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.

import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Result } from 'sarif'
import { renderActionsCell } from './RunCard.renderActionsCell'

jest.mock('./assets/empty.png', () => 'empty.png')

test('only renders action links on the IDE import origin', () => {
	const result = {
		actions: [
			{ text: 'Unavailable action', linkUrl: 'https://example.test/vs/import' },
			{ text: 'Open in IDE', linkUrl: 'https://waveanalysis.microsoft.com/vs/import' },
		],
	} as Result
	const markup = renderToStaticMarkup(<>{renderActionsCell(result)}</>)
	expect(markup).toContain('Unavailable action')
	expect(markup).not.toContain('example.test')
	expect(markup).toContain('href="https://waveanalysis.microsoft.com/vs/import"')
	expect(markup).toContain('rel="noopener noreferrer"')
})
