import './globals.css'
import './theme.css'

const description = 'An independent community building the Solana on-ramp for Ghanaian builders.'

export const metadata = {
  metadataBase: new URL('https://solana-ghana-community.onrender.com'),
  title: { default: 'Solana Ghana — Build, connect, empower', template: '%s — Solana Ghana' },
  description,
  openGraph: {
    siteName: 'Solana Ghana',
    type: 'website',
    images: [{ url: '/solana_ghana.jpeg', width: 1080, height: 1080, alt: 'Solana Ghana Community' }],
  },
  twitter: { card: 'summary' },
}

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>
}
