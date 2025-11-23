import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

function generateCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function GET() {
  try {
    const links = await sql`
      SELECT code, target_url, clicks, last_clicked
      FROM links
      ORDER BY created_at DESC
    `;
    return NextResponse.json(links);
  } catch (error) {
    console.error('Error fetching links:', error);
    return NextResponse.json({ error: 'Failed to fetch links' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { target_url, custom_code } = body;

    if (!target_url || !target_url.match(/^https?:\/\/.+/)) {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    let code = custom_code || generateCode();

    if (custom_code && !custom_code.match(/^[A-Za-z0-9]{6,8}$/)) {
      return NextResponse.json(
        { error: 'Custom code must be 6-8 alphanumeric characters' },
        { status: 400 }
      );
    }

    const existing = await sql`
      SELECT code FROM links WHERE code = ${code}
    `;

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Code already exists' },
        { status: 409 }
      );
    }

    await sql`
      INSERT INTO links (code, target_url, clicks, created_at)
      VALUES (${code}, ${target_url}, 0, NOW())
    `;

    return NextResponse.json({ code, target_url }, { status: 201 });
  } catch (error) {
    console.error('Error creating link:', error);
    return NextResponse.json({ error: 'Failed to create link' }, { status: 500 });
  }
}