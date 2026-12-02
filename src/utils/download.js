import { API_URL } from '../api/client'

// The server gives a ONE-TIME link (valid 60 seconds, works once). Opening it as a
// normal browser download streams the CSV straight to disk: no memory limit, no
// access token in the URL (the random token is the permission).
export function startDownload(link) {
  const url = new URL(link, API_URL).toString()
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
}
