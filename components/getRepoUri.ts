import { Region, Run } from 'sarif'
import { isAzureDevOpsHost, parseLinkUrl } from './linkUrl'

// TODO: Account for URI joins (normalizing slashes).
export function getRepoUri(uri: string | undefined, run: Run, region?: Region | undefined): string | undefined {
	if (!uri) return undefined

	const versionControlDetails = run.versionControlProvenance?.[0]
	if (!versionControlDetails) return undefined // Required.

	const { repositoryUri, revisionId } = versionControlDetails
	const repo = parseLinkUrl(repositoryUri, 'repository')
	if (!repo) return undefined
	repo.search = ''
	repo.hash = ''

	if (isAzureDevOpsHost(repo.hostname)) {
		// Examples:
		// https://dev.azure.com/microsoft/sarif-web-component/_git/sarif-web-component?path=%2F.gitignore
		// https://dev.azure.com/microsoft/sarif-web-component/_git/sarif-web-component?path=%2F.gitignore&version=GCd14c42f18766159a7ef6fbb8858ab5ad4f0b532a
		repo.searchParams.set('path', uri)
		if (revisionId) repo.searchParams.set('version', `GC${revisionId}`)
		if (region?.startLine) { // lines and columns are 1-based, so it is safe to to use simple truthy checks.
			// First three params required even in the most basic case (highlight a single line).
			// If there is no endColumn, we +1 the lineEnd to select the entire line.
			repo.searchParams.set('line', String(region.startLine))
			repo.searchParams.set('lineEnd', String(region.endLine ?? (region.startLine + (region.endColumn ? 0 : 1))))
			repo.searchParams.set('lineStartColumn', String(region.startColumn ?? 1))
			if (region?.endColumn) {
				repo.searchParams.set('lineEndColumn', String(region.endColumn))
			}
		}
		return parseLinkUrl(repo.href, 'repository')?.href
	}

	if (repo.hostname === 'github.com') {
		// Examples:
		// https://github.com/microsoft/sarif-web-component/blob/main/.gitignore
		// https://github.com/microsoft/sarif-web-component/blob/d14c42f18766159a7ef6fbb8858ab5ad4f0b532a/.gitignore
		// https://github.com/microsoft/sarif-web-component/blob/d14c42f18766159a7ef6fbb8858ab5ad4f0b532a/.gitignore#L1
		repo.pathname = `${repo.pathname.replace(/\/$/, '')}/blob/${encodeURIComponent(revisionId ?? 'main')}/${uri.replace(/^\/+/, '')}`
		if (region?.startLine) { // `startLine` is 1-based.
			repo.hash = `L${region.startLine}`
		}
		return parseLinkUrl(repo.href, 'repository')?.href
	}

	return undefined // Unsupported host.
}
