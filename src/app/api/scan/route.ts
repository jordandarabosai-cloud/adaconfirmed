import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    await page.goto(url, { waitUntil: 'networkidle' });

    const results = await new AxeBuilder({ page }).analyze();

    await browser.close();

    return NextResponse.json(results);
  } catch (error: any) {
    console.error('Scan error:', error);
    return NextResponse.json({ error: 'Failed to scan the website: ' + error.message }, { status: 500 });
  }
}
