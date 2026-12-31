// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.

export const actionOrigin = 'https://waveanalysis.microsoft.com'
const actionPaths = ['/vscode/import', '/vs/import']

export function isAzureDevOpsHost(hostname: string): boolean {
	return hostname === 'dev.azure.com' || /^[a-z0-9-]+\.visualstudio\.com$/.test(hostname)
}

export type LinkKind = 'external' | 'repository' | 'action'

export function parseLinkUrl(value: unknown, kind: LinkKind = 'external'): URL | undefined {
	if (typeof value !== 'string') return undefined

	let url: URL
	try {
		url = new URL(value)
	} catch {
		return undefined
	}

	if (url.password) return undefined
	if (kind === 'repository' && isAzureDevOpsHost(url.hostname)) url.username = '' // Azure Repos clone URLs may include `org@`.
	if (url.username) return undefined
	if (kind === 'external') return url.protocol === 'https:' || url.protocol === 'http:' ? url : undefined
	if (url.protocol !== 'https:' || url.port) return undefined
	if (kind === 'action') return url.origin === actionOrigin && actionPaths.includes(url.pathname) ? url : undefined
	if (isAzureDevOpsHost(url.hostname) || url.hostname === 'github.com') return url
}
