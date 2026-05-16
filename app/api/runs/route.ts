import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// Pointing directly to the public/runs folder INSIDE the Next.js project
const RUNS_DIR = path.join(process.cwd(), 'public', 'runs');

export async function GET() {
  try {
    // Check if directory exists, if not return empty array gracefully
    try {
      await fs.access(RUNS_DIR);
    } catch {
      return NextResponse.json([]);
    }

    const entries = await fs.readdir(RUNS_DIR, { withFileTypes: true });
    
    // Find all folders starting with 'run_' and sort them newest first
    const runFolders = entries
      .filter((dirent) => dirent.isDirectory() && dirent.name.startsWith('run_'))
      .map((dirent) => dirent.name)
      .sort()
      .reverse(); 

    const runsData = await Promise.all(
      runFolders.map(async (folder) => {
        try {
          const outPath = path.join(RUNS_DIR, folder, 'output', 'ranked_competitors.json');
          const fileData = await fs.readFile(outPath, 'utf-8');
          const json = JSON.parse(fileData);
          
          return {
            id: folder,
            meta: json.meta,
            target_dossier: json.target_dossier,
            market_frame: json.market_frame,
            ranked_competitors: json.ranked_competitors,
            analyst_notes: json.analyst_notes,
          };
        } catch (e) {
          // If a run is still in progress or failed, it won't have the final JSON yet
          return null; 
        }
      })
    );

    // Filter out nulls (failed/incomplete runs) and return the data
    return NextResponse.json(runsData.filter(Boolean));
    
  } catch (error) {
    console.error("Error reading runs directory:", error);
    return NextResponse.json({ error: 'Failed to read runs directory' }, { status: 500 });
  }
}