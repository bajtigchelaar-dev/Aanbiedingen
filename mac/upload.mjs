// Zet docs/data/ah.json in je GitHub-repository via de GitHub API (geen git nodig).
// Gebruik: GITHUB_TOKEN=... REPO=gebruiker/Aanbiedingen node mac/upload.mjs docs/data/ah.json
import { readFile } from 'node:fs/promises';

const [, , file] = process.argv;
const token = process.env.GITHUB_TOKEN;
const repo = process.env.REPO;
if (!file || !token || !repo) {
  console.error('Gebruik: GITHUB_TOKEN=… REPO=gebruiker/repo node mac/upload.mjs <bestand>');
  process.exit(1);
}

const api = `https://api.github.com/repos/${repo}/contents/${file}`;
const headers = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'aanbiedingen-mac',
};

const content = await readFile(file);

for (let attempt = 1; attempt <= 3; attempt++) {
  // Huidige versie opvragen (nodig om hem te mogen overschrijven).
  const cur = await fetch(`${api}?ref=main`, { headers });
  let sha;
  if (cur.ok) {
    const j = await cur.json();
    sha = j.sha;
    if (j.content && Buffer.from(j.content, 'base64').equals(content)) {
      console.log('Geen wijzigingen, niets geüpload.');
      process.exit(0);
    }
  } else if (cur.status !== 404) {
    console.error(`Kon ${file} niet opvragen: ${cur.status} ${await cur.text()}`);
    process.exit(1);
  }

  const res = await fetch(api, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: `AH-aanbiedingen bijgewerkt ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
      content: content.toString('base64'),
      branch: 'main',
      ...(sha ? { sha } : {}),
    }),
  });
  if (res.ok) {
    console.log(`✓ ${file} geüpload naar ${repo}`);
    process.exit(0);
  }
  if (res.status === 409 && attempt < 3) continue; // tegelijk gewijzigd: opnieuw proberen
  console.error(`Uploaden mislukt: ${res.status} ${await res.text()}`);
  if (res.status === 401 || res.status === 403) {
    console.error('Het token is verlopen of heeft geen schrijfrechten. Draai mac/installeer.sh opnieuw met een nieuw token.');
  }
  process.exit(1);
}
