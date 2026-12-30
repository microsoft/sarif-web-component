// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.

import { Tooltip } from 'azure-devops-ui/TooltipEx'
import { Link } from 'azure-devops-ui/Link'
import * as React from 'react'
import { Result } from 'sarif'
import { getRepoUri } from './getRepoUri'
import { parseLinkUrl } from './linkUrl'
import { Hi } from './Hi'
import './RunCard.renderCell.scss'
import { TooltipSpan } from './TooltipSpan'
import { tryLink, tryOr } from './try'

interface SimpleRegion {
	startLine?: number
	startColumn?: number
	endColumn?: number
}

function openInNewTab(fileName: string, text: string, region: SimpleRegion | undefined): void {
	const line = region?.startLine ?? 1
	const col = region?.startColumn ?? 1
	const length = Math.max((region?.endColumn ?? col) - col, 0)
	const [_, pre, hi, post] = new RegExp(`((?:.*?\\n){${line - 1}}.{${col - 1}})(.{${length}})((?:.|\\n)*)`, 's').exec(text)

	const escape = unsafe => unsafe
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#039;");

	const {document} = window.open()
	document.title = fileName
	document.body.innerHTML = `<pre>${escape(pre)}<mark>${escape(hi)}</mark>${escape(post)}</pre>`
	setTimeout(() => document.body.querySelector('mark').scrollIntoView({ block: 'center' }))
}

// TODO:
// Unify runArt vs resultArt.
// Distinguish uri and text.
export function renderPathCell(result: Result) {
	const ploc = result.locations?.[0]?.physicalLocation
	const resArtLoc
	    =  ploc?.artifactLocation
		?? result.analysisTarget
	const runArt = result.run.artifacts?.[resArtLoc?.index ?? -1]
	const runArtLoc = runArt?.location
	const uri
		=  resArtLoc?.description?.text
		?? runArtLoc?.description?.text // vs runArt?.description?.text?
		?? resArtLoc?.uri
		?? runArtLoc?.uri // Commonly a relative URI.

	const [path, fileName] = (() => {
		if (!uri) return ['—']
		const index = uri.lastIndexOf('/')
		return index >= 0
			? [uri.slice(0, index), uri.slice(index + 1)]
			: [uri]
	})()
	const uriWithEllipsis = fileName // This is what ultimately gets displayed
		? <span className="midEllipsis">
			<span><Hi>{path}</Hi></span>
			<span><Hi>/{fileName}</Hi></span>
		</span>
		: <Hi>{uri ?? '—'}</Hi>
	
	// Example of href scenario:
	// uri  = src\Prototypes\README.md
	// href = https://org.visualstudio.com/project/_git/repo?path=%2Fsrc%2FPrototypes%2FREADME.md&_a=preview
	const href = resArtLoc?.properties?.['href']

	const runArtContentsText = runArt?.contents?.text
	const repoUri = getRepoUri(uri, result.run, ploc?.region) ?? uri

	const region = ploc?.region
	const onClick = event => {
		event.preventDefault()
		event.stopPropagation()
		openInNewTab(fileName, runArtContentsText, region) // BUG: if uri is "aaa", then fileName will be empty
	}
	const renderUri = (className: string) => {
		if (uri?.endsWith('.dll')) return uriWithEllipsis
		if (parseLinkUrl(href)) return tryLink(() => href, uriWithEllipsis, className)
		if (runArtContentsText) {
			return <Link className={className} excludeTabStop onClick={onClick}>{uriWithEllipsis}</Link>
		}
		return tryLink(() => repoUri, uriWithEllipsis, className)
	}

	const rowClasses = 'bolt-table-two-line-cell-item flex-row scroll-hidden'

	return tryOr(
		() => <div className="flex-column scroll-hidden">
			<div className={rowClasses}>
				<div className="fontsize font-size swcWidth100">{/* Constraining width to 100% to play well with the Tooltip. */}
					<Tooltip overflowOnly={true}>
						<pre style={{ margin: 0 }}><code><Hi>{result.locations[0].logicalLocations[0].fullyQualifiedName}</Hi></code></pre>
					</Tooltip>
				</div>
			</div>
			{tryOr(() => {
				if (!uri) throw undefined
				return <div className={rowClasses}>
					{/* TODO: Enable tooltip if a) inner !== href, or b) inner === href and inner is clipped (aka overflowing) */}
					<TooltipSpan overflowOnly={true} text={href ?? uri}>
						{renderUri('fontSize font-size secondary-text swcColorUnset swcWidth100' /* Override .bolt-list-cell */)}
					</TooltipSpan>
				</div>
			})}
		</div>,
		() => <div className="flex-row scroll-hidden">{/* From Advanced table demo. */}
			{/* Since we don't know when the ellipsis text is in effect, thus TooltipSpan.overflowOnly=false/default */}
			{/* Consider overflowOnly=false for the other branch above. */}
			<TooltipSpan text={href ?? uri}>
				{renderUri('swcColorUnset')}
			</TooltipSpan>
		</div>
	)
}
