// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.

import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Result } from 'sarif'
import { renderActionsCell } from './RunCard.renderActionsCell'
import { ActionProps, generatedActions } from './Viewer.Types'

jest.mock('./assets/empty.png', () => 'empty.png')

test('renders only generated actions on the IDE import routes', () => {
	const reportActions: ActionProps[] = [{ text: 'Report action', linkUrl: 'https://waveanalysis.microsoft.com/vs/import' }]
	const result = { message: {}, actions: reportActions } as unknown as Result
	expect(renderToStaticMarkup(<>{renderActionsCell(result)}</>)).toBe('')

	generatedActions.set(result, [
		{ text: 'Unavailable action', linkUrl: 'https://example.test/vs/import' },
		{ text: 'Open in IDE', linkUrl: 'https://waveanalysis.microsoft.com/vs/import' },
	])
	const markup = renderToStaticMarkup(<>{renderActionsCell(result)}</>)
	expect(markup).toContain('Unavailable action')
	expect(markup).not.toContain('example.test')
	expect(markup).not.toContain('Report action')
	expect(markup).toContain('href="https://waveanalysis.microsoft.com/vs/import"')
	expect(markup).toContain('rel="noopener noreferrer"')
})