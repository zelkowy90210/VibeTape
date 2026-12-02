// Eksport "Mojej taśmy" do listy odtwarzania M3U (działa m.in. w VLC).
export function downloadM3U(tracks, filename = 'moja-tasma.m3u') {
  const lines = ['#EXTM3U'];
  for (const t of tracks) {
    lines.push(`#EXTINF:${Math.round(t.duration ?? -1)},${t.artist} - ${t.name}`);
    lines.push(t.audio);
  }
  const blob = new Blob([lines.join('\n')], { type: 'audio/x-mpegurl' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
