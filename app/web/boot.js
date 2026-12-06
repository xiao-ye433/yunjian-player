/* Standalone boot shim: capture the plugin factory that normally belongs to the DSH client module loader. */
window.__ModuleLoader__ = {
  load(definition) {
    window.__YunjianDefinition = definition
  },
}
