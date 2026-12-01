/* eslint-env node */

const fs = require('node:fs');
const path = require('node:path');

// react-native-css-interop 0.2.7 eagerly reads RN 0.88's deprecated
// ImageBackground getter. This app uses View/Image instead, so omit its unused
// registration. Patch both entry points and reapply after every npm install.
const packageRoot = path.dirname(
  require.resolve('react-native-css-interop/package.json'),
);
const patches = [
  {
    file: 'src/runtime/components.ts',
    importLine: '  ImageBackground,\n',
    registration:
      'remapProps(ImageBackground, {\n' +
      '  className: "style",\n' +
      '  imageClassName: "imageStyle",\n' +
      '});\n',
  },
  {
    file: 'dist/runtime/components.js',
    importLine: '',
    registration:
      '(0, api_1.remapProps)(react_native_1.ImageBackground, {\n' +
      '    className: "style",\n' +
      '    imageClassName: "imageStyle",\n' +
      '});\n',
  },
];

const updates = patches.map(({ file, importLine, registration }) => {
  const filename = path.join(packageRoot, file);
  const original = fs.readFileSync(filename, 'utf8');
  const patched = original.replace(importLine, '').replace(registration, '');
  if (patched.includes('ImageBackground')) {
    throw new Error(`Review the NativeWind compatibility patch for ${file}`);
  }
  return { filename, original, patched };
});

for (const { filename, original, patched } of updates) {
  if (original !== patched) {
    fs.writeFileSync(filename, patched);
  }
}
