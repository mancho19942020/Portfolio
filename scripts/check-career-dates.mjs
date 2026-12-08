import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const portfolio = readFileSync(resolve(root, 'constants.ts'), 'utf8');
const cv = readFileSync(resolve(root, 'assets/docs/german-david-alvarez-cv.html'), 'utf8');

function matchDate(source, pattern, label) {
  const match = source.match(pattern);
  if (!match) throw new Error(`Could not find ${label} date`);
  return match[1].replace(/\s*[–-]\s*/, ' - ').trim();
}

function monthIndex(value) {
  const match = value.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/);
  if (!match) throw new Error(`Invalid career date: ${value}`);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return Number(match[2]) * 12 + months.indexOf(match[1]);
}

const jobs = [
  {
    name: '8020REI',
    portfolio: /company: "8020REI",[\s\S]*?period: "([^"]+)"/,
    cv: /job-heading">Senior Product Designer \| 8020REI<\/p>\s*<p class="job-details">([^|]+)\|/,
  },
  {
    name: 'RD Studio',
    portfolio: /company: "Rd Studio",[\s\S]*?period: "([^"]+)"/,
    cv: /job-heading">Industrial Designer \| RD Studio<\/p>\s*<p class="job-details">([^<]+)<\/p>/,
  },
  {
    name: 'Metro de Bogotá',
    portfolio: /company: "Metro de Bogotá",[\s\S]*?period: "([^"]+)"/,
    cv: /job-heading">Creative Designer \| Metro de Bogotá<\/p>\s*<p class="job-details">([^|]+)\|/,
  },
  {
    name: 'Habi',
    portfolio: /company: "Habi",[\s\S]*?period: "([^"]+)"/,
    cv: /job-heading">Product Designer \| Habi<\/p>\s*<p class="job-details">([^|]+)\|/,
  },
];

const dates = Object.fromEntries(jobs.map(({ name, portfolio: sitePattern, cv: cvPattern }) => {
  const siteDate = matchDate(portfolio, sitePattern, `${name} portfolio`);
  const cvDate = matchDate(cv, cvPattern, `${name} CV`);
  if (siteDate !== cvDate) {
    throw new Error(`${name} dates disagree: portfolio "${siteDate}", CV "${cvDate}"`);
  }
  const [start, end] = siteDate.split(' - ');
  if (end !== 'Present' && monthIndex(start) > monthIndex(end)) throw new Error(`${name} ends before it starts`);
  return [name, { start, end }];
}));

const chronological = ['RD Studio', 'Metro de Bogotá', 'Habi', '8020REI'];
for (let i = 1; i < chronological.length; i++) {
  const previous = chronological[i - 1];
  const current = chronological[i];
  if (monthIndex(dates[previous].end) > monthIndex(dates[current].start)) {
    throw new Error(`${previous} and ${current} dates overlap`);
  }
}

console.log('All four career date ranges match across portfolio and CV, in chronological order without overlap.');
