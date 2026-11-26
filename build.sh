set -e
mkdir -p dist
cat src/j1.js src/j2.js src/j3.js src/j4.js src/j5.js src/j6.js > /tmp/all.js
node --check /tmp/all.js
if grep -n '</script' /tmp/all.js; then echo 'literal closing script tag in JS'; exit 1; fi
{
  cat src/head.html
  cat src/font.css src/a.css src/b.css src/c.css src/d.css
  printf '</style>\n</head>\n<body>\n'
  cat src/body.html
  printf '<script>\n'
  cat /tmp/all.js
  printf '</script>\n</body>\n</html>\n'
} > dist/index.html
wc -c dist/index.html
