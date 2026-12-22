import { createLink } from '@tanstack/react-router'
import { Button } from 'antd'

/**
 * A router link that looks like an antd button. Style it with `color` and
 * `variant`: the router uses `type` for itself, so `type="primary"` has no effect
 */
const LinkButton = createLink(Button)

export default LinkButton
