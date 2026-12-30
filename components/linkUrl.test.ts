// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.

import { getRepoUri } from './getRepoUri'
import { parseLinkUrl } from './linkUrl'
import { Run } from 'sarif'

test('only absolute HTTP and HTTPS destinations are allowed for documentation', () => {
	expect(parseLinkUrl('http://example.test/docs')?.href).toBe('http://example.test/docs')
	expect(parseLinkUrl('https://example.test/docs')?.href).toBe('https://example.test/docs')
	expect(parseLinkUrl('/docs')).toBeUndefined()
	expect(parseLinkUrl('ftp://example.test/docs')).toBeUndefined()
	expect(parseLinkUrl({ href: 'https://example.test/docs' })).toBeUndefined()
})

test('repository, work-item and action URLs use their approved HTTPS origins', () => {
	expect(parseLinkUrl('https://github.com/org/repo', 'repository')).toBeDefined()
	expect(parseLinkUrl('https://org.visualstudio.com/project', 'workItem')).toBeDefined()
	expect(parseLinkUrl('https://dev.azure.com/org/project', 'workItem')).toBeDefined()
	expect(parseLinkUrl('https://waveanalysis.microsoft.com/vs/import', 'action')).toBeDefined()
	expect(parseLinkUrl('http://github.com/org/repo', 'repository')).toBeUndefined()
	expect(parseLinkUrl('https://example.test/repo', 'repository')).toBeUndefined()
	expect(parseLinkUrl('https://dev.azure.com:8443/org/project', 'workItem')).toBeUndefined()
	expect(parseLinkUrl('https://github.com/org/repo', 'workItem')).toBeUndefined()
	expect(parseLinkUrl('https://dev.azure.com/org/project', 'action')).toBeUndefined()
})

test('repository links preserve paths, revisions and line selections', () => {
	const run = {
		versionControlProvenance: [{ repositoryUri: 'https://dev.azure.com/org/project/_git/repo', revisionId: 'ref&name' }],
	} as Run
	const url = new URL(getRepoUri('src/a & b.ts', run, { startLine: 3 }))
	expect(url.searchParams.get('path')).toBe('src/a & b.ts')
	expect(url.searchParams.get('version')).toBe('GCref&name')
	expect(url.searchParams.get('lineEnd')).toBe('4')

	run.versionControlProvenance[0].repositoryUri = 'https://github.com/org/repo'
	expect(getRepoUri('src/a b.ts', run, { startLine: 3 })).toBe('https://github.com/org/repo/blob/ref%26name/src/a%20b.ts#L3')

	run.versionControlProvenance[0].repositoryUri = 'http://github.com/org/repo'
	expect(getRepoUri('src/a b.ts', run)).toBeUndefined()
})
