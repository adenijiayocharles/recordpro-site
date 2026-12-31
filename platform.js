// Fits the page to the visitor's system, and points the download buttons at the
// files in the latest release. Without it the page reads for both systems and
// every button opens the releases page.
(async () => {
  const system = navigator.userAgentData?.platform || navigator.platform || '';
  // An iPad calls itself a Mac, and has a touch screen.
  const os = /^win/i.test(system) ? 'win' : /^mac/i.test(system) && navigator.maxTouchPoints <= 1 ? 'mac' : null;
  if (!os) return;

  for (const el of document.querySelectorAll('[data-mac][data-win]')) el.textContent = el.dataset[os];

  const main = document.querySelectorAll('[data-download="main"]');
  const label = (text) => main.forEach((a) => { if (!a.closest('.bar')) a.textContent = text; });
  label(os === 'win' ? 'Download for Windows' : 'Download for macOS');

  let release;
  try {
    const answer = await fetch('https://api.github.com/repos/adenijiayocharles/recordpro/releases/latest');
    if (!answer.ok) return;
    release = await answer.json();
  } catch {
    return;
  }

  const file = (ending) => release.assets
    .find((a) => a.name.endsWith(ending) && a.browser_download_url.startsWith('https://github.com/adenijiayocharles/recordpro/'))
    ?.browser_download_url;
  document.querySelectorAll('[data-version]').forEach((el) => { el.textContent = release.tag_name; });
  const point = (url) => main.forEach((a) => { a.href = url; });
  const note = document.querySelector('[data-download-note]');

  if (os === 'win') {
    const setup = file('_x64-setup.exe');
    if (setup) return point(setup);
    label('See releases');
    note.textContent = 'The Windows installer arrives with the next release.';
    note.hidden = false;
    return;
  }

  const arm = file('_aarch64.dmg');
  const intel = file('_x64.dmg');
  if (!arm || !intel) return;
  // Only some browsers say which chip a Mac has, so the other one stays a click away.
  let chip;
  try {
    chip = (await navigator.userAgentData?.getHighEntropyValues(['architecture']))?.architecture;
  } catch {
    chip = undefined;
  }
  const onIntel = chip === 'x86';
  point(onIntel ? intel : arm);
  label(onIntel ? 'Download for Intel Mac' : 'Download for Apple Silicon');
  const other = document.createElement('a');
  other.href = onIntel ? arm : intel;
  other.textContent = onIntel ? 'Download the Apple Silicon version' : 'Download the Intel version';
  note.replaceChildren(onIntel ? 'Apple Silicon Mac? ' : 'Intel Mac? ', other);
  note.hidden = false;
})();
