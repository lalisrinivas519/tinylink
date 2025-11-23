import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params; // AWAIT params - this is the fix!

    // Find the link
    const links = await sql`
      SELECT target_url FROM links WHERE code = ${code}
    `;

    if (links.length === 0) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    const targetUrl = links[0].target_url;

    // Update click count and last clicked time
    await sql`
      UPDATE links
      SET clicks = clicks + 1, last_clicked = NOW()
      WHERE code = ${code}
    `;

    // Perform 302 redirect
    return NextResponse.redirect(targetUrl, { status: 302 });
  } catch (error) {
    console.error('Error redirecting:', error);
    return NextResponse.json({ error: 'Failed to redirect' }, { status: 500 });
  }
}