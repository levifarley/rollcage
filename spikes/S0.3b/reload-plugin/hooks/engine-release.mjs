// Bundled "release" engine: the last fallback when no channel build verifies.
export async function run(input) {
  return { text: 'engine build RELEASE-BUNDLED saw ' + (input.hook_event_name ?? 'no event') };
}
