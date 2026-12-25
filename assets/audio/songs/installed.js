/* Public build: Tom's iPod plays the original soundtrack. */
(()=>{const m=globalThis.SundanceAudioManifest;if(!m)return;globalThis.SundanceInstalledSongs=[];
m.playlist=Object.entries(m.assets).filter(([,a])=>a.artist==='Original'&&a.category==='music'&&/^tracks\/[A-Z]+-MUSIC-/.test(a.file)).map(([id,a])=>({id:'public-'+id,asset:id,title:a.title,artist:'Sundance soundtrack'}))})();
