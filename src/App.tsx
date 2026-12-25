import { useEffect, useMemo, useState } from 'react';
import { AnimationPreview } from './components/AnimationPreview';

type DialogueLine = { id: number; characterId: number; text: string; start: number; duration: number };
type Scene = { id: number; title: string; duration: number; description: string; dialogue?: DialogueLine[] };
type Character = { id: number; name: string; color: string; voice: string };
type Project = { name: string; script: string; scenes: Scene[]; characters: Character[] };
const STORAGE_KEY = 'ai-video-studio.project.v1';
const voices = ['Belum dipilih', 'Pria dewasa', 'Wanita dewasa', 'Anak-anak', 'Orang tua'];
const starter: Project = {
  name: 'Episode Baru',
  script: 'Pagi hari di sebuah kampung. Budi bertemu Sari dan mereka mulai berbincang.',
  scenes: [
    { id: 1, title: 'Pembukaan kampung', duration: 8, description: 'Suasana kampung pada pagi hari.' },
    { id: 2, title: 'Tokoh muncul', duration: 10, description: 'Karakter utama masuk dan menyapa.' },
    { id: 3, title: 'Percakapan', duration: 12, description: 'Dua karakter mulai berbicara.' }
  ],
  characters: [
    { id: 1, name: 'Budi', color: '#f59e0b', voice: voices[0] },
    { id: 2, name: 'Sari', color: '#ec4899', voice: voices[0] }
  ]
};
function isProject(value: unknown): value is Project {
  if (!value || typeof value !== 'object') return false;
  const p = value as Record<string, unknown>;
  return typeof p.name === 'string' && typeof p.script === 'string' &&
    Array.isArray(p.scenes) && p.scenes.every((s: any) => Number.isInteger(s.id) && typeof s.title === 'string' && Number.isFinite(s.duration) && typeof s.description === 'string' && (s.dialogue === undefined || (Array.isArray(s.dialogue) && s.dialogue.every((d: any) => Number.isInteger(d.id) && Number.isInteger(d.characterId) && typeof d.text === 'string' && Number.isFinite(d.start) && Number.isFinite(d.duration))))) &&
    Array.isArray(p.characters) && p.characters.every((c: any) => Number.isInteger(c.id) && typeof c.name === 'string' && /^#[0-9a-f]{6}$/i.test(c.color) && typeof c.voice === 'string');
}
function readProject(): Project {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) { const parsed: unknown = JSON.parse(saved); if (isProject(parsed)) return { ...parsed, scenes: parsed.scenes.map(scene => ({ ...scene, dialogue: scene.dialogue ?? [] })) }; }
  } catch { /* Use a clean starter project if browser storage is unavailable or corrupt. */ }
  return starter;
}
export default function App() {
  const [tab, setTab] = useState('Studio');
  const [project, setProject] = useState<Project>(readProject);
  const [active, setActive] = useState(() => readProject().scenes[0]?.id ?? 0);
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState('Perubahan tersimpan otomatis di browser ini.');
  const { name, script, scenes, characters } = project;
  const total = useMemo(() => scenes.reduce((sum, scene) => sum + scene.duration, 0), [scenes]);
  const selectedScene = scenes.find(scene => scene.id === active);
  const update = (patch: Partial<Project>) => setProject(current => ({ ...current, ...patch }));
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(project)); setNotice('Tersimpan otomatis'); }
    catch { setNotice('Penyimpanan browser penuh/tidak tersedia. Gunakan Ekspor JSON.'); }
  }, [project]);
  useEffect(() => {
    if (!scenes.some(scene => scene.id === active)) setActive(scenes[0]?.id ?? 0);
  }, [scenes, active]);
  const exportProject = () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'proyek-animasi-2d.json'; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('File proyek berhasil diekspor.');
  };
  const importProject = async (file?: File) => {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isProject(parsed)) throw new Error('Format proyek tidak sesuai.');
      update({ ...parsed, scenes: parsed.scenes.map(scene => ({ ...scene, dialogue: scene.dialogue ?? [] })) }); setActive(parsed.scenes[0]?.id ?? 0); setNotice('Proyek berhasil diimpor.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Gagal membaca file proyek.'); }
  };
  const addScene = () => {
    const id = Math.max(0, ...scenes.map(scene => scene.id)) + 1;
    update({ scenes: [...scenes, { id, title: 'Adegan ' + id, duration: 8, description: 'Deskripsi adegan baru.' }] });
    setActive(id);
  };
  const patchScene = (id: number, patch: Partial<Scene>) => update({ scenes: scenes.map(scene => scene.id === id ? { ...scene, ...patch } : scene) });
  const addDialogue = (scene: Scene) => {
    const lines = scene.dialogue ?? [];
    const id = Math.max(0, ...lines.map(line => line.id)) + 1;
    const firstCharacter = characters[0]?.id ?? 0;
    patchScene(scene.id, { dialogue: [...lines, { id, characterId: firstCharacter, text: '', start: 0, duration: 3 }] });
  };
  const patchDialogue = (scene: Scene, lineId: number, patch: Partial<DialogueLine>) => {
    patchScene(scene.id, { dialogue: (scene.dialogue ?? []).map(line => line.id === lineId ? { ...line, ...patch } : line) });
  };
  const removeDialogue = (scene: Scene, lineId: number) => {
    patchScene(scene.id, { dialogue: (scene.dialogue ?? []).filter(line => line.id !== lineId) });
  };

  const moveScene = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= scenes.length) return;
    const reordered = [...scenes];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    update({ scenes: reordered });
  };
  const formatDuration = (seconds: number) => `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}d`;
  const durationStatus = total < 60 ? 'Tambahkan durasi hingga minimal 1 menit.' : total > 180 ? 'Durasi melebihi target 3 menit.' : 'Durasi sesuai target episode 1–3 menit.';

  const addCharacter = () => {
    const id = Math.max(0, ...characters.map(character => character.id)) + 1;
    update({ characters: [...characters, { id, name: 'Karakter ' + id, color: '#60a5fa', voice: voices[0] }] });
  };
  const patchCharacter = (id: number, patch: Partial<Character>) => update({ characters: characters.map(character => character.id === id ? { ...character, ...patch } : character) });
  const removeCharacter = (id: number) => update({
    characters: characters.filter(character => character.id !== id),
    scenes: scenes.map(scene => ({ ...scene, dialogue: (scene.dialogue ?? []).filter(line => line.characterId !== id) }))
  });
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">✦</div><div><b>ANIMORA</b><small>2D VIDEO STUDIO</small></div></div>
      <div className="side-label">WORKSPACE</div>
      {['Studio', 'Karakter', 'Storyboard', 'Suara', 'Pengaturan'].map(item => <button key={item} className={'nav-item ' + (tab === item ? 'selected' : '')} onClick={() => setTab(item)}>{item}</button>)}
      <div className="sidebar-bottom">● Mode ringan aktif<small>2D • Preview lokal</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">PROJECT / ANIMATION</div><input aria-label="Nama proyek" className="project-title" value={name} onChange={event => update({ name: event.target.value })} /></div>
        <div className="top-actions"><span className="save-state">● {notice}</span><button className="btn secondary" onClick={exportProject}>Ekspor JSON</button><label className="btn secondary file-button">Impor JSON<input aria-label="Impor file proyek JSON" type="file" accept="application/json,.json" onChange={event => { void importProject(event.target.files?.[0]); event.currentTarget.value = ''; }} /></label><button className="btn primary" onClick={() => setTab('Storyboard')}>Storyboard →</button></div>
      </header>
      {tab === 'Studio' && <section className="content">
        <div className="page-heading"><div><div className="eyebrow">STUDIO ANIMASI</div><h1>Wujudkan cerita menjadi animasi.</h1><p>Susun adegan, atur karakter, dan tinjau sebelum rendering.</p></div><span className="pill">DRAFT</span></div>
        <div className="stats-grid"><div className="stat-card"><small>JUMLAH ADEGAN</small><strong>{scenes.length}</strong><span>Dalam episode</span></div><div className="stat-card"><small>KARAKTER</small><strong>{characters.length}</strong><span>Terdaftar</span></div><div className="stat-card"><small>DURASI RENCANA</small><strong>{total}s</strong><span>Total adegan</span></div></div>
        <div className="workspace-grid"><section className="panel"><div className="panel-head"><div><b>Preview adegan</b><small>Pratinjau 2D ringan</small></div><span className="pill">ADEGAN {active || '-'}</span></div><AnimationPreview playing={playing} scene={active} sceneTitle={selectedScene?.title ?? ''} description={selectedScene?.description ?? ''} characters={characters} /><div className="preview-controls"><button className="btn primary" onClick={() => setPlaying(value => !value)}>{playing ? 'Ⅱ Jeda' : '▶ Putar preview'}</button><span>Preview demonstrasi • belum render final</span></div></section>
          <section className="panel"><div className="panel-head"><div><b>Naskah cerita</b><small>Ide utama episode</small></div></div><textarea aria-label="Naskah cerita" value={script} onChange={event => update({ script: event.target.value })} /><div className="script-foot"><span>{script.length} karakter teks</span><button className="text-button" onClick={() => setTab('Storyboard')}>Atur storyboard →</button></div></section></div>
        <section className="panel scene-panel"><div className="panel-head"><div><b>Urutan adegan</b><small>Pilih adegan untuk preview</small></div><button className="btn secondary small" onClick={addScene}>＋ Tambah adegan</button></div>
          {scenes.length === 0 && <p className="empty-state">Belum ada adegan. Tambahkan adegan untuk memulai.</p>}
          <div className="timeline-summary"><b>{formatDuration(total)}</b><span>{durationStatus}</span></div>
          {scenes.map((scene, index) => <div className={'scene-row ' + (active === scene.id ? 'active' : '')} key={scene.id}><button className="scene-select" onClick={() => setActive(scene.id)}><b>{index + 1}. {scene.title}</b><small>{scene.description}</small></button><span className="scene-duration">{scene.duration}s</span><div className="scene-order"><button aria-label={`Pindahkan ${scene.title} ke atas`} disabled={index === 0} onClick={() => moveScene(index, -1)}>↑</button><button aria-label={`Pindahkan ${scene.title} ke bawah`} disabled={index === scenes.length - 1} onClick={() => moveScene(index, 1)}>↓</button></div></div>)}
        </section>
      </section>}
      {tab === 'Karakter' && <section className="content"><div className="page-heading"><div><div className="eyebrow">ASSET MANAGER</div><h1>Karakter</h1><p>Kelola tokoh yang digunakan dalam episode.</p></div><button className="btn primary" onClick={addCharacter}>＋ Tambah karakter</button></div>
        {characters.length === 0 && <div className="panel empty-state">Belum ada karakter. Tambahkan karakter untuk memulai.</div>}
        <div className="character-grid">{characters.map(character => <div className="panel character-card" key={character.id}><div className="avatar" style={{ background: character.color }}>{character.name.trim()[0]?.toUpperCase() ?? '?'}</div><input aria-label="Nama karakter" value={character.name} onChange={event => patchCharacter(character.id, { name: event.target.value })} /><label>Warna karakter<input aria-label="Warna karakter" type="color" value={character.color} onChange={event => patchCharacter(character.id, { color: event.target.value })} /></label><label>Profil suara<select value={character.voice} onChange={event => patchCharacter(character.id, { voice: event.target.value })}>{voices.map(voice => <option key={voice} value={voice}>{voice}</option>)}</select></label><button className="text-button danger" onClick={() => removeCharacter(character.id)}>Hapus karakter</button></div>)}</div>
      </section>}
      {tab === 'Storyboard' && <section className="content"><div className="page-heading"><div><div className="eyebrow">SCENE EDITOR</div><h1>Storyboard</h1><p>Atur judul, deskripsi, dan durasi setiap adegan.</p></div><button className="btn primary" onClick={addScene}>＋ Tambah adegan</button></div>
        {scenes.length === 0 && <div className="panel empty-state">Belum ada adegan. Gunakan tombol Tambah adegan.</div>}
        <div className="timeline-summary"><b>{formatDuration(total)}</b><span>{durationStatus}</span></div>{scenes.map((scene, index) => <div className="panel edit-scene" key={scene.id}><b>{index + 1}</b><div className="edit-fields"><input aria-label="Judul adegan" value={scene.title} onChange={event => patchScene(scene.id, { title: event.target.value })} /><textarea aria-label="Deskripsi adegan" value={scene.description} onChange={event => patchScene(scene.id, { description: event.target.value })} /></div><label>Durasi (detik)<input type="number" min="1" max="180" value={scene.duration} onChange={event => patchScene(scene.id, { duration: Math.min(180, Math.max(1, Number(event.target.value) || 1)) })} /></label><div className="dialogue-editor"><div className="dialogue-heading"><b>Dialog adegan</b><button className="btn secondary small" onClick={() => addDialogue(scene)} disabled={characters.length === 0}>＋ Tambah dialog</button></div>{(scene.dialogue ?? []).map(line => <div className="dialogue-line" key={line.id}><select aria-label="Pembicara dialog" value={line.characterId} onChange={event => patchDialogue(scene, line.id, { characterId: Number(event.target.value) })}>{characters.map(character => <option key={character.id} value={character.id}>{character.name || 'Karakter tanpa nama'}</option>)}</select><textarea aria-label="Teks dialog" placeholder="Tulis kalimat yang diucapkan tokoh..." value={line.text} onChange={event => patchDialogue(scene, line.id, { text: event.target.value })} /><label>Mulai (detik)<input type="number" min="0" max={Math.max(0, scene.duration - 1)} value={line.start} onChange={event => patchDialogue(scene, line.id, { start: Math.min(scene.duration - 1, Math.max(0, Number(event.target.value) || 0)) })} /></label><label>Lama (detik)<input type="number" min="1" max={scene.duration} value={line.duration} onChange={event => patchDialogue(scene, line.id, { duration: Math.min(scene.duration, Math.max(1, Number(event.target.value) || 1)) })} /></label><button className="text-button danger" onClick={() => removeDialogue(scene, line.id)}>Hapus dialog</button></div>)}{(scene.dialogue ?? []).length === 0 && <p className="empty-state">Belum ada dialog. Tambahkan dialog dan pilih tokoh pembicaranya.</p>}{characters.length === 0 && <p className="empty-state">Tambahkan karakter terlebih dahulu agar bisa memilih pembicara.</p>}</div><div className="story-actions"><button className="order-button" aria-label="Pindahkan ke atas" disabled={index === 0} onClick={() => moveScene(index, -1)}>↑</button><button className="order-button" aria-label="Pindahkan ke bawah" disabled={index === scenes.length - 1} onClick={() => moveScene(index, 1)}>↓</button><button className="icon-button" onClick={() => update({ scenes: scenes.filter(item => item.id !== scene.id) })}>Hapus</button></div></div>)}
      </section>}
      {tab === 'Suara' && <section className="content"><div className="page-heading"><div><div className="eyebrow">VOICE PROFILES</div><h1>Profil suara</h1><p>Atur kategori suara karakter. Fitur ini belum menghasilkan audio.</p></div></div><div className="panel voice-list">{characters.map(character => <div className="voice-row" key={character.id}><b>{character.name || 'Karakter tanpa nama'}</b><select aria-label={'Profil suara ' + character.name} value={character.voice} onChange={event => patchCharacter(character.id, { voice: event.target.value })}>{voices.map(voice => <option key={voice} value={voice}>{voice}</option>)}</select></div>)}{characters.length === 0 && <p className="empty-state">Tambahkan karakter terlebih dahulu.</p>}</div></section>}
      {tab === 'Pengaturan' && <section className="content"><div className="page-heading"><div><div className="eyebrow">PREFERENCES</div><h1>Pengaturan</h1><p>Status fitur dalam versi uji awal.</p></div></div><div className="panel settings"><div><b>Mode produksi</b><span>Animasi 2D</span><strong>Aktif</strong></div><div><b>Preview</b><span>PixiJS Canvas lokal</span><strong>Aktif</strong></div><div><b>Penyimpanan</b><span>Browser localStorage + ekspor/impor JSON</span><strong>Aktif</strong></div><div><b>Render MP4</b><span>FFmpeg worker belum terhubung</span><strong>Belum tersedia</strong></div><div><b>Telegram bot</b><span>Integrasi tahap berikutnya</span><strong>Belum tersedia</strong></div></div></section>}
    </main>
  </div>;
}