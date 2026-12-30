import { renderToStaticMarkup } from 'react-dom/server'
import { renderPathCell } from './RunCard.renderPathCell'
import { demoResults } from './PathCellDemo'

test('renderPathCell', () => {
	for (const result of demoResults()) {
		expect(renderToStaticMarkup(renderPathCell(result))).not.toBe('')
	}
})

test('renders only approved source file destinations as links', () => {
	const location = { uri: 'src/sample.ts', properties: { href: 'https://example.test/sample.ts' } }
	const [result] = demoResults()
	result.locations = [{ physicalLocation: { artifactLocation: location } }]
	const fallback = renderToStaticMarkup(renderPathCell(result))
	expect(fallback).toContain('sample.ts')
	expect(fallback).not.toContain('href=')

	location.properties.href = 'https://github.com/org/repo/blob/main/src/sample.ts'
	const linked = renderToStaticMarkup(renderPathCell(result))
	expect(linked).toContain(`href="${location.properties.href}"`)
	expect(linked).toContain('rel="noopener noreferrer"')
})
