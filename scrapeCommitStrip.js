import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'fs';
import md5 from 'md5';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const CACHE_DIR = 'cache';
if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR);
}

const cacheGet = (key) => {
    const file = `${CACHE_DIR}/${key}.html`;
    if (fs.existsSync(file)) {
        return fs.readFileSync(file, 'utf8');
    }
    return null;
};

const cacheSet = (key, value) => {
    fs.writeFileSync(`${CACHE_DIR}/${key}.html`, value);
};

async function fetchPage(url) {
    const key = md5(url);
    const cached = cacheGet(key);
    if (cached) return cached;

    await sleep(800); // be gentle
    console.log('LIVE FETCH', url);
    const res = await axios.get(url, { headers: { 'User-Agent': 'learnnode-scraper' } });
    cacheSet(key, res.data);
    return res.data;
}

function parseComicPage(html) {
    const $ = cheerio.load(html);
    const article = $('article').first();
    const title = article.find('h1.entry-title').text().trim() || $('title').text().trim();
    const img = article.find('.entry-content img').first();
    const imgSrc = img.attr('src') || '';
    const alt = img.attr('alt') || '';
    const date = article.find('time').attr('datetime') || article.find('time').text().trim();
    return { title, imgSrc, alt, date };
}

async function collectComicUrls(limit = 10) {
    const collected = [];
    let listUrl = 'https://www.commitstrip.com/en/';
    const seen = new Set();

    while (collected.length < limit && listUrl) {
        const html = await fetchPage(listUrl);
        const $ = cheerio.load(html);

        $('.excerpt a').each((_, el) => {
            const href = $(el).attr('href');
            if (!href) return;
            if (seen.has(href)) return;
            seen.add(href);
            collected.push(href);
        });

        if (collected.length >= limit) break;

        listUrl = $('link[rel="next"]').attr('href') || $('.nav-previous a').first().attr('href');
        if (!listUrl) break;
    }

    return collected.slice(0, limit);
}

async function scrapeCommitStrip() {
    const urls = await collectComicUrls(10);
    if (!urls.length) {
        console.error('No comics found.');
        return;
    }

    for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        const html = await fetchPage(url);
        const { title, imgSrc, alt, date } = parseComicPage(html);
        console.log(`#${i + 1}`, title || '(no title)');
        console.log('URL:', url);
        console.log('Image:', imgSrc);
        console.log('Alt:', alt);
        console.log('Date:', date, '\n');
    }
}

scrapeCommitStrip();
