import { CommunitySite } from '@/components/community-site'

export const metadata = {
  title: 'Courses',
  description: 'A test-driven Rust-to-Solana course in four tracks, from Rust basics to validator internals.',
}

export default function Courses() { return <CommunitySite page="courses" /> }
