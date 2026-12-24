import { useEffect, useRef } from 'react';
import { Application, Container, Graphics, Text } from 'pixi.js';

type PreviewCharacter = { id: number; name: string; color: string };
type Props = {
  playing: boolean;
  scene: number;
  sceneTitle: string;
  description: string;
  characters: PreviewCharacter[];
};

function makeCharacter(character: PreviewCharacter, index: number, count: number) {
  const root = new Container();
  const spacing = 650 / Math.max(count, 1);
  const x = 155 + spacing * (index + 0.5);
  root.position.set(x, 355);
  const shirt = character.color || '#60a5fa';
  const shadow = new Graphics().ellipse(0, 3, 38, 9).fill({ color: '#243447', alpha: 0.22 });
  const legs = new Graphics()
    .moveTo(-10, -9).lineTo(-13, 27).stroke({ color: '#34445a', width: 9, cap: 'round' })
    .moveTo(10, -9).lineTo(13, 27).stroke({ color: '#34445a', width: 9, cap: 'round' });
  const arms = new Graphics()
    .moveTo(-17, -55).lineTo(-31, -23).stroke({ color: shirt, width: 10, cap: 'round' })
    .moveTo(17, -55).lineTo(31, -23).stroke({ color: shirt, width: 10, cap: 'round' });
  const body = new Graphics().roundRect(-21, -65, 42, 61, 13).fill(shirt);
  const neck = new Graphics().rect(-6, -75, 12, 15).fill('#d9a77f');
  const head = new Graphics().circle(0, -91, 24).fill('#edc19d');
  const hair = new Graphics().arc(0, -96, 24, Math.PI, Math.PI * 2).lineTo(24, -90).lineTo(-24, -90).closePath().fill('#49382f');
  const face = new Graphics()
    .circle(-8, -91, 2.7).fill('#253044')
    .circle(8, -91, 2.7).fill('#253044')
    .moveTo(-5, -79).quadraticCurveTo(0, -75, 5, -79).stroke({ color: '#985b55', width: 2 });
  const name = new Text({
    text: character.name.trim() || 'Karakter',
    style: { fill: '#172033', fontSize: 15, fontWeight: 'bold' }
  });
  name.anchor.set(0.5, 0);
  name.position.set(0, 15);
  root.addChild(shadow, legs, arms, body, neck, head, hair, face, name);
  return root;
}

export function AnimationPreview({ playing, scene, sceneTitle, description, characters }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const playRef = useRef(playing);
  const titleRef = useRef<Text | null>(null);
  const subtitleRef = useRef<Text | null>(null);
  useEffect(() => { playRef.current = playing; }, [playing]);
  useEffect(() => {
    if (titleRef.current) titleRef.current.text = scene ? 'ADEGAN ' + scene + ' • ' + sceneTitle : 'BELUM ADA ADEGAN';
    if (subtitleRef.current) subtitleRef.current.text = description || 'Tambahkan deskripsi adegan di Storyboard.';
  }, [scene, sceneTitle, description]);
  useEffect(() => {
    let disposed = false;
    let initialized = false;
    let resizeObserver: ResizeObserver | undefined;
    const app = new Application();
    const setup = async () => {
      if (!host.current) return;
      await app.init({
        background: '#9bc8dc',
        resizeTo: host.current,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 1.5)
      });
      initialized = true;
      if (disposed || !host.current) { app.destroy(); return; }
      host.current.appendChild(app.canvas);
      const world = new Container();
      app.stage.addChild(world);
      const sky = new Graphics().rect(0, 0, 960, 540).fill('#9bc8dc');
      const sun = new Graphics().circle(790, 90, 42).fill('#ffe59a');
      const hill = new Graphics().ellipse(210, 390, 260, 75).fill('#8eb58a')
        .ellipse(750, 400, 300, 90).fill('#86ad82');
      const ground = new Graphics().rect(0, 390, 960, 150).fill('#79a878');
      const house = new Graphics().rect(100, 205, 210, 185).fill('#f1d5a7')
        .poly([90, 210, 205, 105, 320, 210]).fill('#9b6552')
        .rect(175, 285, 55, 105).fill('#765143')
        .rect(125, 245, 38, 42).fill('#a9d5e4')
        .rect(250, 245, 38, 42).fill('#a9d5e4');
      world.addChild(sky, sun, hill, ground, house);
      const visibleCharacters = characters.slice(0, 6);
      visibleCharacters.forEach((character, index) => world.addChild(makeCharacter(character, index, visibleCharacters.length)));
      if (visibleCharacters.length === 0) {
        const hint = new Text({ text: 'Tambahkan karakter untuk melihat tokoh di sini', style: { fill: '#243447', fontSize: 18 } });
        hint.anchor.set(0.5);
        hint.position.set(590, 310);
        world.addChild(hint);
      }
      const title = new Text({
        text: scene ? 'ADEGAN ' + scene + ' • ' + sceneTitle : 'BELUM ADA ADEGAN',
        style: { fill: '#ffffff', fontSize: 20, fontWeight: 'bold', dropShadow: { color: '#26384a', alpha: 0.45, blur: 3, distance: 1 } }
      });
      title.position.set(22, 18);
      const subtitle = new Text({
        text: description || 'Tambahkan deskripsi adegan di Storyboard.',
        style: { fill: '#ffffff', fontSize: 13, dropShadow: { color: '#26384a', alpha: 0.55, blur: 3, distance: 1 } }
      });
      subtitle.position.set(22, 47);
      world.addChild(title, subtitle);
      titleRef.current = title;
      subtitleRef.current = subtitle;
      const resizeWorld = () => {
        if (host.current) world.scale.set(host.current.clientWidth / 960, host.current.clientHeight / 540);
      };
      resizeWorld();
      resizeObserver = new ResizeObserver(resizeWorld);
      resizeObserver.observe(host.current);
      let elapsed = 0;
      app.ticker.add(ticker => {
        if (!playRef.current) return;
        elapsed += ticker.deltaTime;
        visibleCharacters.forEach((_, index) => {
          const actor = world.children[5 + index] as Container | undefined;
          if (actor) {
            actor.y = 355 + Math.sin(elapsed * 0.07 + index * 1.4) * 4;
            actor.rotation = Math.sin(elapsed * 0.045 + index) * 0.025;
          }
        });
      });
    };
    void setup().catch(error => console.error('Gagal memuat preview PixiJS:', error));
    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      titleRef.current = null;
      subtitleRef.current = null;
      if (initialized) app.destroy();
    };
  }, [characters]);
  return <div className="pixi-host" ref={host} aria-label="Pratinjau animasi 2D" />;
}
