// Copyright (c) Microsoft Corporation. All rights reserved.
// Licensed under the MIT License.

import './RunCard.renderCell.scss'

import * as React from 'react'

import { ActionProps, generatedActions } from './Viewer.Types';
import { Link } from 'azure-devops-ui/Link';
import { Result } from 'sarif'
import { parseLinkUrl } from './linkUrl'

const emptyPng = require('./assets/empty.png')
const vsCodePng = require('./assets/vscode-icon.png')
const vsPng = require('./assets/vs-icon.png')

const images = {
    empty: emptyPng,
    vscode: vsCodePng,
    vs: vsPng
}

function renderAction(props: ActionProps) {
    const { text, linkUrl, imageName, className } = props
    const url = parseLinkUrl(linkUrl, 'action')
    if (!url) return text
    return <Link href={url.href} target="_blank" rel="noopener noreferrer" className={className}>
            <img src={images[imageName ?? 'empty']} alt={text} />
            {text}
        </Link>
}

export function renderActionsCell(result: Result) {
    return generatedActions.get(result)?.map((actionProps, index) => <div key={index} className="action">{renderAction(actionProps)}</div>);
}
