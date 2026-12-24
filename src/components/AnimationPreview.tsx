import { useEffect, useRef } from 'react';
import { Application, Container, Graphics, Text } from 'pixi.js';

type Props = { playing: boolean; scene: number };
export function AnimationPreview({ playing, scene }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const playRef = useRef(playing);
  const labelRef = useRef<Text | null>(null);
  useEffect(() => { playRef.current = playing; }, [playing]);
  useEffect(() => { if (labelRef.current) labelRef.current.text = scene ? 'PREVIEW ADEGAN ' + scene : 'BELUM ADA ADEGAN'; }, [scene]);
  useEffect(() => {
    let disposed = false;
    let initialized = false;
    const app = new Application();
    const setup = async () => {
      if (!host.current) return;
      await app.init({ background: '#9bc8dc', resizeTo: host.current, antialias: true, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, 1.5) });
      initialized = true;
      if (disposed) { app.destroy(); return; }
      appRef.current = app;
      host.current.appendChild(app.canvas);
      const world = new Container();
      app.stage.addChild(world);
      const sky = new Graphics().rect(0, 0, 960, 540).fill('#9bc8dc');
      const sun = new Graphics().circle(790, 90, 42).fill('#ffe59a');
      const ground = new Graphics().rect(0, 360, 960, 180).fill('#79a878');
      const house = new Graphics().rect(100, 205, 210, 160).fill('#f1d5a7').poly([90, 210, 205, 105, 320, 210]).fill('#9b6552').rect(175, 265, 55, 100).fill('#765143');
      const person = new Container();
      person.addChild(
        new Graphics().ellipse(0, 4, 38, 9).fill({ color: '#334155', alpha: 0.25 }),
        new Graphics().roundRect(-22, -65, 44, 68, 14).fill('#f59e0b'),
        new Graphics().circle(0, -87, 26).fill('#f0c7a1'),
        new Graphics().arc(0, -93, 26, Math.PI, Math.PI * 2).lineTo(26, -91).lineTo(-26, -91).closePath().fill('#49352d'),
        new Graphics().circle(-9, -88, 3).fill('#263241').circle(9, -88, 3).fill('#263241'),
        new Graphics().roundRect(-5, -77, 10, 3, 2).fill('#8e4b4b')
      );
      person.position.set(490, 350);
      world.addChild(sky, sun, ground, house, person);
      const label = new Text({ text: scene ? 'PREVIEW ADEGAN ' + scene : 'BELUM ADA ADEGAN', style: { fill: '#ffffff', fontSize: 20, fontWeight: 'bold' } });
      label.position.set(22, 20);
      world.addChild(label);
      labelRef.current = label;
      let elapsed = 0;
      app.ticker.add(ticker => {
        if (!playRef.current) return;
        elapsed += ticker.deltaTime;
        person.y = 350 + Math.sin(elapsed * 0.08) * 5;
        person.rotation = Math.sin(elapsed * 0.05) * 0.035;
      });
    };
    void setup().catch(error => { console.error('Gagal memuat preview PixiJS:', error); });
    return () => {
      disposed = true;
      labelRef.current = null;
      appRef.current = null;
      if (initialized) app.destroy();
    };
  }, []);
  return <div className="pixi-host" ref={host} aria-label="Pratinjau animasi 2D" />;
}