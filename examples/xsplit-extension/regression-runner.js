(() => {
  var TIMEOUT_MS = 5000;

  function now() {
    return Date.now();
  }

  function timeout(promise, label) {
    return new Promise((resolve, reject) => {
      var timer = setTimeout(() => {
        reject(new Error(label + ' timed out after ' + TIMEOUT_MS + 'ms'));
      }, TIMEOUT_MS);
      Promise.resolve(promise).then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (error) => {
          clearTimeout(timer);
          reject(error);
        }
      );
    });
  }

  function shapedObject(value) {
    return value !== null && typeof value === 'object';
  }

  function runCheck(id, fn) {
    var started = now();
    return Promise.resolve()
      .then(fn)
      .then(
        (value) => ({
          id: id,
          status: 'pass',
          durationMs: now() - started,
          value: value === undefined ? null : value,
        }),
        (error) => ({
          id: id,
          status: 'fail',
          durationMs: now() - started,
          error: error && error.stack ? error.stack : String(error),
        })
      );
  }

  function getXjs() {
    if (typeof require === 'function') {
      return require('xjs');
    }
    if (window.XJS) {
      return window.XJS;
    }
    throw new Error('XJS browser bundle is not loaded');
  }

  ['OnDialogLoadStart', 'OnDialogTitleChange', 'OnDialogLoadEnd'].forEach((callbackName) => {
    if (typeof window[callbackName] !== 'function') {
      window[callbackName] = () => {};
    }
  });

  function render(results) {
    window.__xjsRegressionResults = results;
    var status = document.getElementById('status');
    var output = document.getElementById('results');
    var failed = results.filter((item) => item.status !== 'pass');
    if (status) {
      status.textContent = failed.length ? failed.length + ' checks failed' : 'All checks passed';
    }
    if (output) {
      output.textContent = JSON.stringify(results, null, 2);
    }
  }

  window.__xjsRegressionResults = [];
  window.__runXjsRegressionSuite = () => {
    var xjs = getXjs();
    var app = new xjs.App();
    var checks = [
      runCheck('xjs.ready resolves', () => timeout(xjs.ready(), 'xjs.ready').then(() => true)),
      runCheck('ExtensionWindow.getInstance', () => Boolean(xjs.ExtensionWindow.getInstance())),
      runCheck('App.getVersion', () =>
        timeout(app.getVersion(), 'App.getVersion').then((version) => {
          if (typeof version !== 'string') {
            throw new Error('Expected version string');
          }
          return version;
        })
      ),
      runCheck('App.getResolution', () =>
        timeout(app.getResolution(), 'App.getResolution').then((resolution) => {
          if (!shapedObject(resolution)) {
            throw new Error('Expected resolution object');
          }
          return resolution;
        })
      ),
      runCheck('App.getFrametime', () =>
        timeout(app.getFrametime(), 'App.getFrametime').then((frametime) => {
          if (typeof frametime !== 'number') {
            throw new Error('Expected frametime number');
          }
          return frametime;
        })
      ),
      runCheck('Dialog create/show/close', () => {
        var dialog = xjs.Dialog.createDialog('http://localhost:3999/xsplit-extension/config.html');
        if (!dialog) {
          throw new Error('Dialog.createDialog returned nothing');
        }
        dialog.show();
        dialog.close();
        return true;
      }),
      runCheck('Scene and source-list subscriptions', () => {
        xjs.ExtensionWindow.on('scene-load', () => {});
        xjs.ExtensionWindow.on('sources-list-highlight', () => {});
        xjs.ExtensionWindow.on('sources-list-select', () => {});
        xjs.ExtensionWindow.on('sources-list-update', () => {});
        return true;
      }),
      runCheck('CEF 103 ES2022 runtime support', () => {
        var checks = {
          arrayAt: [1].at(-1) === 1,
          objectHasOwn: Object.hasOwn({ available: true }, 'available'),
          errorCause: new Error('outer', { cause: 'inner' }).cause === 'inner',
          regexpIndices: /x/d.exec('x').indices[0][0] === 0,
        };
        var unsupported = Object.keys(checks).filter((key) => !checks[key]);
        if (unsupported.length) {
          throw new Error('Missing ES2022 support: ' + unsupported.join(', '));
        }
        return checks;
      }),
    ];

    return Promise.all(checks).then((results) => {
      render(results);
      return results;
    });
  };
})();
