// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.

import { ITreeColumn } from 'azure-devops-ui/TreeEx'
import { ITreeItemEx } from 'azure-devops-ui/Utilities/TreeItemProvider'
import { renderToStaticMarkup } from 'react-dom/server'
import { Result } from 'sarif'
import { renderCell } from './RunCard.renderCell'

type TestResult = Pick<Result, 'message' | 'workItemUris'>

function renderResultCell(id: string, result: TestResult) {
	const column = { id, renderCell } as ITreeColumn<TestResult>
	const item: ITreeItemEx<TestResult> = { depth: 0, underlyingItem: { data: result } }
	return renderToStaticMarkup(column.renderCell(0, 1, column, item))
}

test.each(['text', 'markdown'] as const)('renders approved %s links and leaves other labels unlinked', kind => {
	const message = '[Reference](https://example.test/docs) and [Appendix](ftp://example.test/docs)'
	const result = { message: kind === 'text' ? { text: message } : { markdown: message } }
	const markup = renderResultCell('Details', result)
	expect(markup).toContain('href="https://example.test/docs"')
	expect(markup).toContain('rel="noopener noreferrer"')
	expect(markup).toContain('Appendix')
	expect(markup).not.toContain('href="ftp:')
})

test('work-item links require an absolute web URL', () => {
	const result = { message: {}, workItemUris: ['ftp://example.test/org/_workitems/edit/1'] }
	const unlinked = renderResultCell('Bug', result)
	expect(unlinked).not.toContain('href=')
	expect(unlinked).not.toContain('example.test')

	result.workItemUris[0] = 'https://example.test/org/_workitems/edit/1'
	const linked = renderResultCell('Bug', result)
	expect(linked).toContain(`href="${result.workItemUris[0]}"`)
	expect(linked).toContain('rel="noopener noreferrer"')
})
