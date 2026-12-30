// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.

import 'react-dom'
jest.mock('react-dom')

import { observable } from 'mobx'
import { Result, Run } from 'sarif'
import { RunStore } from './RunStore'
import { Viewer } from './Viewer'
import { generatedActions } from './Viewer.Types'

import { MobxFilter } from './FilterBar'
jest.mock('./FilterBar')

it('does not explode', () => { // Bare bones perf is 0.2s
	const run = {
		tool: { driver: { name: "Sample Tool" } },
		results: [{
			message: { text: 'Message 1' },
		}],
	} as Run

	const runStore = new RunStore(run, 0, new MobxFilter())
})

it('handles multiple logs', () => {
	const viewer = new Viewer({})
	
})

it('keeps IDE action metadata in separate query parameters', () => {
	const run: Run = {
		_index: 3,
		_augmented: false,
		_rulesInUse: new Map(),
		_agesInUse: new Map(),
		tool: { driver: { name: 'Sample Tool' } },
		properties: { buildId: 123, artifactName: 'build & tests', filePath: 'logs/a#b.sarif' },
		versionControlProvenance: [{ repositoryUri: 'https://org@dev.azure.com/org/My%20Project/_git/my%20repo' }],
		results: [{ message: { text: 'Message' } } as Result],
	}

	const filter = new MobxFilter()
	filter.getState = () => ({})
	new RunStore(run, 0, filter, observable.box(false))

	const actions = generatedActions.get(run.results[0])
	expect(actions).toHaveLength(2)
	for (const action of actions) {
		const url = new URL(action.linkUrl)
		expect(url.origin).toBe('https://waveanalysis.microsoft.com')
		expect(url.searchParams.get('artifactName')).toBe('build & tests')
		expect(url.searchParams.get('filePath')).toBe('logs/a#b.sarif')
		expect(url.searchParams.get('organization')).toBe('org')
		expect(url.searchParams.get('project')).toBe('My Project')
		expect(url.searchParams.get('repoName')).toBe('my repo')
		expect(url.searchParams.get('runIndex')).toBe('3')
		expect(url.searchParams.get('resultIndex')).toBe('0')
		expect(url.searchParams.get('source')).toBe('1esscans')
	}
})

it('does not generate actions without build metadata', () => {
	const result = { message: { text: 'Message' } } as Result
	const run = {
		tool: { driver: { name: 'Sample Tool' } },
		versionControlProvenance: [{ repositoryUri: 'https://dev.azure.com/org/project/_git/repo' }],
		results: [result],
	} as Run

	const filter = new MobxFilter()
	filter.getState = () => ({})
	new RunStore(run, 0, filter, observable.box(false))

	expect(generatedActions.has(result)).toBe(false)
})