import { handle } from '../../../lib/api';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const GET = (request) => handle(request);
export const POST = (request) => handle(request);
