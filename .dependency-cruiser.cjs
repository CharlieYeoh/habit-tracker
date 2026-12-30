/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
  {
      name: 'core-must-be-pure',
      comment:
        'src/core/ must be 100% pure TypeScript so it stays portable and easy to test. Move React/Electron/Node code to src/renderer/ or src/main/.',
      severity: 'error',
      from: { path: '^src/core/' },
      to: {
        path: '^(src/(main|preload|renderer)/|electron$|react$|react-dom$|node:|(fs|path|os|crypto|child_process)$)'
      }
    },
    {
      name: 'renderer-no-electron-or-node',
      comment:
        'src/renderer/ must not import Electron, Node built-ins, or src/main/ directly. Use the typed window.habitApi bridge from src/preload/ instead.',
      severity: 'error',
      from: { path: '^src/renderer/' },
      to: {
        path: '^(src/main/|electron$|node:|(fs|path|os|crypto|child_process)$)'
      }
    }
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.web.json' }
  }
}