const fs = require('fs')
const read = (f) => fs.readFileSync(f, 'utf8')
const js = require('esbuild').buildSync({
  stdin: {
    contents: ['core', 'game', 'play', 'story', 'atmosphere', 'audio', 'art', 'night', 'start']
      .map((name) => read('src/' + name + '.js'))
      .join('\n'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
  target: 'es2020',
}).outputFiles[0].text
let fonts = '',
  credits = read('node_modules/three/LICENSE')
for (let [f, w] of [
  ['fredoka', 600],
  ['fredoka', 700],
  ['nunito', 800],
  ['fraunces', 900],
  ['ibm-plex-mono', 500],
  ['barlow-condensed', 700],
  ['caveat', 600],
]) {
  fonts +=
    '@font-face{font-family:' +
    f +
    ';font-weight:' +
    w +
    ';src:url(data:font/woff2;base64,' +
    fs
      .readFileSync('node_modules/@fontsource/' + f + '/files/' + f + '-latin-' + w + '-normal.woff2')
      .toString('base64') +
    ')}'
  if (w != 600) credits += '\n' + read('node_modules/@fontsource/' + f + '/LICENSE')
}
fs.writeFileSync(
  'index.html',
  read('src/index.html')
    .replace('/*fonts*/', fonts)
    .replace('/*story*/', ['story', 'guide', 'radio'].map((s) => read('src/' + s + '.css')).join('\n'))
    .replace('/*game*/', () => js)
    .replace(
      '<!--licenses-->',
      () => '<script type="text/plain" id="licenses">' + credits + '</script>',
    ),
)
