import { renderToStaticMarkup } from 'react-dom/server'
import { renderPathCell } from './RunCard.renderPathCell'
import { demoResults } from './PathCellDemo'
import { Run } from 'sarif'

test('renderPathCell', () => {
	for (const result of demoResults()) {
		expect(renderToStaticMarkup(renderPathCell(result))).not.toBe('')
	}
})

test('renders only web source file destinations as links', () => {
	const location = { uri: 'src/sample.ts', properties: { href: 'ftp://example.test/sample.ts' } }
	const [result] = demoResults()
	result.locations = [{ physicalLocation: { artifactLocation: location } }]
	const fallback = renderToStaticMarkup(renderPathCell(result))
	expect(fallback).toContain('sample.ts')
	expect(fallback).not.toContain('href=')

	location.properties.href = 'https://example.test/sample.ts'
	const linked = renderToStaticMarkup(renderPathCell(result))
	expect(linked).toContain(`href="${location.properties.href}"`)
	expect(linked).toContain('rel="noopener noreferrer"')
})

test('keeps the embedded preview when the file destination is rejected', () => {
	const location = { uri: 'src/sample.ts', index: 0, properties: { href: 'ftp://example.test/sample.ts' } }
	const [result] = demoResults()
	result.run = { tool: { driver: { name: 'Tool' } }, artifacts: [{ contents: { text: 'content' } }] } as Run
	result.locations = [{ physicalLocation: { artifactLocation: location } }]
	const markup = renderToStaticMarkup(renderPathCell(result))
	expect(markup).toContain('role="button"')
	expect(markup).not.toContain('href=')
})
