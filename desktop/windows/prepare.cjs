'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const pkg = require('./package.json');
const web = require(path.join(root, 'package.json'));
if (pkg.version !== web.version) throw new Error('Windows and web versions differ');
const dist = path.join(root, 'dist');
if (!fs.readFileSync(path.join(dist, 'index.html'), 'utf8').includes('src="./assets/')) {
  throw new Error('Build Vite with a relative base before preparing Windows assets');
}
const destination = path.join(__dirname, 'app');
fs.rmSync(destination, { recursive: true, force: true });
fs.cpSync(dist, destination, { recursive: true });
