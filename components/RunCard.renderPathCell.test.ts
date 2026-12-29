import { renderToStaticMarkup } from 'react-dom/server'
import { renderPathCell } from './RunCard.renderPathCell'
import { demoResults } from './PathCellDemo'

test('renderPathCell', () => {
	for (const result of demoResults()) {
		expect(renderToStaticMarkup(renderPathCell(result))).not.toBe('')
	}
})
