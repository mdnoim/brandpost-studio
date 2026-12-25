"use client";

import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CannotMakeVideo, download, videoMp4 } from "@/lib/export-media";
import { countWords, hasPlaceholder, hookProblems, textProblems } from "@/lib/rules";
import { brandFor, scriptOf, slug } from "@/lib/slides";
import { actions } from "@/lib/store";
import type { PlanPost, Script, Workspace } from "@/lib/types";
import { useRewrite } from "@/lib/use-rewrite";
import { FPS, MAX_SECONDS, MAX_VOICE_SECONDS, MIN_SECONDS, VIDEO_SIZES, timeline, type VideoSize } from "@/lib/video-timing";
import { removeVoice, saveVoice, useVoice } from "@/lib/voice";
import { roundButton } from "../editorial/round-button";
import { RewritePart, WriteStatus } from "../editorial/rewrite";
import { Button, Switch } from "../ui";
import { PostVideo, type PostVideoProps } from "../video/post-video";
import { EditorLayout, Section, smallButton } from "./editor";

export function VideoEditor({ ws, post }: { ws: Workspace; post: PlanPost }) {
  const brand = brandFor(ws, post);
  const script = scriptOf(post);
  const { music, voice } = post.video ?? { music: false, voice: null };
  const [size, setSize] = useState<VideoSize>("feed");
  const [progress, setProgress] = useState<number | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [upload, setUpload] = useState(0);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const [player, setPlayer] = useState<PlayerRef | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const ai = useRewrite(ws);
  const id = useId();
  const url = useVoice(ws.id, post.id, voice && `${voice.name}-${voice.seconds}-${upload}`);

  const hook = post.hook || "Your hook goes here";
  const key = JSON.stringify([brand, hook, script, music, url, voice?.seconds]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- key covers every value used here
  const props = useMemo<PostVideoProps>(() => ({ brand, hook, script, music, voice: url, voiceSeconds: url ? voice?.seconds : undefined }), [key]);
  const { frames, natural } = timeline(hook, script, props.voiceSeconds);
  const seconds = Math.round(frames / FPS);
  const { w, h } = VIDEO_SIZES[size];

  const save = (x: Partial<Script>) => actions.editContent(ws.id, post.id, { script: { ...script, ...x } });
  const point = (i: number, x: Partial<Script["points"][number]>) => save({ points: script.points.map((p, n) => (n === i ? { ...p, ...x } : p)) });
  const sound = (x: Partial<NonNullable<PlanPost["video"]>>) => actions.editPost(ws.id, post.id, { video: { music, voice, ...x } });

  const said = [...script.points.map((p) => p.say), script.cta].join("\n");
  const words = countWords(`${hook} ${said}`);
  const gap = Math.max(5, Math.round((Math.abs(natural - (natural > MAX_SECONDS ? MAX_SECONDS : MIN_SECONDS)) * 2.6) / 5) * 5);
  const notes = [
    ...(script.points.some((p) => !p.say.trim()) ? ["Fill in all three points before you download."] : []),
    ...(!voice && natural > MAX_SECONDS + 1 ? [`Captions will be quick to read. Cut about ${gap} words.`] : []),
    ...(!voice && natural < MIN_SECONDS - 1 ? [`Captions will be slow. Add about ${gap} words.`] : []),
    ...(hasPlaceholder(said) ? ["Swap the parts in [brackets] for your own before you post."] : []),
    ...hookProblems(post.hook, brand),
    ...textProblems(said, brand),
  ];

  async function pickVoice(f?: File) {
    if (!f) return;
    setVoiceNote("Reading the recording…");
    const r = await saveVoice(ws.id, post.id, f);
    if ("problem" in r) return setVoiceNote(r.problem);
    setVoiceNote(null);
    setUpload((n) => n + 1);
    sound({ voice: { name: f.name, seconds: r.seconds } });
  }

  async function make() {
    const ctl = (abort.current = new AbortController());
    setProgress(0);
    setFailed(null);
    try {
      download(await videoMp4(props, size, ctl.signal, setProgress), `${slug(brand, post)}-${w}x${h}.mp4`);
    } catch (e) {
      if (!ctl.signal.aborted) {
        console.error(e);
        setFailed(e instanceof CannotMakeVideo ? "This browser can’t make MP4 files. Open the page in a current version of Chrome, Edge or Safari on a computer." : "The video couldn’t be made. Close other heavy tabs and try again.");
      }
    }
    setProgress(null);
  }

  return (
    <EditorLayout
      id={post.id}
      date={post.date}
      title={<>Edit your<br /><span className="accent-serif">video</span></>}
      stage={
        <>
          <div role="radiogroup" aria-label="Video size" className="mb-6 flex rounded-full bg-white p-1 text-black">
            {(Object.keys(VIDEO_SIZES) as VideoSize[]).map((s) => (
              <label key={s} className={`flex h-10 items-center rounded-full px-4 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${s === size ? "bg-black text-white" : "hover:bg-tint"}`}>
                <input type="radio" name="size" checked={s === size} onChange={() => setSize(s)} className="sr-only" />{VIDEO_SIZES[s].label}
              </label>
            ))}
          </div>
          <div className={`w-full overflow-hidden rounded-card shadow-paper ${size === "feed" ? "max-w-[min(440px,54dvh)]" : "max-w-[min(340px,40dvh)] max-lg:max-w-[300px]"}`} data-testid="artwork">
            <Player key={size} component={PostVideo} inputProps={props} durationInFrames={frames} fps={FPS} compositionWidth={w} compositionHeight={h} ref={setPlayer} clickToPlay initialFrame={Math.min(60, frames - 1)} acknowledgeRemotionLicense style={{ width: "100%" }} />
          </div>
          <Transport player={player} frames={frames} />
        </>
      }
    >
      <Section title="Script" action={<RewritePart ai={ai} post={post} part="script" />}>
        <p className="-mt-2 mb-5 text-sm text-quiet">{words} words, {seconds} seconds{voice ? ", timed to your recording" : ""}. The words appear on screen as captions.</p>
        <WriteStatus ai={ai} className="mb-5 empty:hidden" />
        <div className="space-y-6">
          <div>
            <label htmlFor={`${id}h`} className="mb-1.5 block text-sm font-medium">Hook</label>
            <textarea id={`${id}h`} rows={1} maxLength={280} value={post.hook} onChange={(e) => actions.editPost(ws.id, post.id, { hook: e.target.value.replace(/\n/g, " ") })} className="field field-sizing-content resize-none" />
          </div>
          {script.points.map((p, i) => (
            <fieldset key={i} className="flex gap-4">
              <legend className="sr-only">Point {i + 1}</legend>
              <span aria-hidden className="w-7 shrink-0 font-serif text-[44px] italic leading-none text-brand">{i + 1}</span>
              <div className="min-w-0 flex-1 space-y-2">
                <input aria-label={`Point ${i + 1} title`} maxLength={60} value={p.title} placeholder="A few words shown large" onChange={(e) => point(i, { title: e.target.value })} className="field font-semibold" />
                <textarea aria-label={`Point ${i + 1}, what is said`} rows={2} maxLength={400} value={p.say} placeholder="One or two sentences, the way you’d say them" onChange={(e) => point(i, { say: e.target.value })} className="field field-sizing-content resize-none" />
              </div>
            </fieldset>
          ))}
          <div>
            <label htmlFor={`${id}c`} className="mb-1.5 block text-sm font-medium">Ending</label>
            <textarea id={`${id}c`} rows={1} maxLength={200} value={script.cta} onChange={(e) => save({ cta: e.target.value })} className="field field-sizing-content resize-none" />
          </div>
          {notes.length > 0 && <ul role="status" className="space-y-1 text-sm font-medium">{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
        </div>
      </Section>

      <Section title="Sound">
        <div className="divide-y divide-hair rounded-panel border border-hair">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="min-w-0 max-w-[34ch]">
              <p className="font-semibold">Voiceover</p>
              <p className="wrap-break-word text-sm text-quiet">{voice ? `${voice.name}, ${Math.round(voice.seconds)} seconds` : `Optional. Read the script aloud and upload it, up to ${MAX_VOICE_SECONDS} seconds.`}</p>
              {voice && !url && <p className="text-sm font-medium">This recording isn’t in this browser any more. Upload it again.</p>}
            </div>
            <div className="flex gap-2">
              {voice && <button type="button" className={smallButton} onClick={() => { void removeVoice(ws.id, post.id); sound({ voice: null }); }}>Remove</button>}
              <button type="button" className={smallButton} onClick={() => file.current?.click()}>{voice ? "Replace" : "Upload"}</button>
              <input ref={file} type="file" accept="audio/*" aria-label="Voiceover file" data-testid="voice" className="sr-only" tabIndex={-1} onChange={(e) => { void pickVoice(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
            {voiceNote && <p role="status" className="w-full text-sm font-medium">{voiceNote}</p>}
          </div>
          <label className="flex items-center justify-between gap-4 p-5">
            <span className="max-w-[34ch]"><span className="block font-semibold">Soft background music</span><span className="block text-sm text-quiet">A quiet original track. It drops lower under a voiceover.</span></span>
            <Switch checked={music} onChange={(on) => sound({ music: on })} />
          </label>
        </div>
      </Section>

      <Section title="Download">
        {progress === null ? (
          <Button disabled={script.points.some((p) => !p.say.trim()) || Boolean(voice && !url)} onClick={make}>Download MP4, {w} × {h}</Button>
        ) : (
          <div className="rounded-panel border border-hair p-5">
            <div className="flex items-center justify-between gap-4"><p role="status" className="font-semibold tabular-nums">Making your video, {Math.round(progress * 100)}%</p><button type="button" className={smallButton} onClick={() => abort.current?.abort()}>Cancel</button></div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-tint"><div className="h-full bg-brand" style={{ width: `${progress * 100}%` }} /></div>
            <p className="mt-3 text-sm text-quiet">It’s made on your own device. Keep this tab open.</p>
          </div>
        )}
        {failed && <p role="alert" className="mt-3 text-sm font-medium">{failed}</p>}
      </Section>
    </EditorLayout>
  );
}

const clock = (f: number) => `0:${String(Math.floor(f / FPS)).padStart(2, "0")}`;

/** Play and scrub controls under the video, so nothing covers the picture. */
function Transport({ player, frames }: { player: PlayerRef | null; frames: number }) {
  const [playing, setPlaying] = useState(false);
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (!player) return;
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    const tick = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    player.addEventListener("play", on);
    player.addEventListener("pause", off);
    player.addEventListener("ended", off);
    player.addEventListener("frameupdate", tick);
    return () => {
      player.removeEventListener("play", on);
      player.removeEventListener("pause", off);
      player.removeEventListener("ended", off);
      player.removeEventListener("frameupdate", tick);
      setPlaying(false);
    };
  }, [player]);
  const toggle = (e: React.MouseEvent) => {
    if (!player) return;
    if (!playing && frame >= frames - 2) player.seekTo(0);
    player.toggle(e);
  };
  return (
    <div className="mt-6 flex w-full max-w-[420px] items-center gap-4">
      <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className={`${roundButton} size-14`}>
        <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden><path d={playing ? "M7 5h3.500v14H7zM13.5 5H17v14h-3.500z" : "M8 5.200v13.600L19 12z"} /></svg>
      </button>
      <input type="range" aria-label="Position in the video" aria-valuetext={clock(frame)} min={0} max={frames - 1} value={Math.min(frame, frames - 1)} onChange={(e) => player?.seekTo(Number(e.target.value))} className="h-11 min-w-0 flex-1 accent-yellow focus-visible:outline-black" />
      <span className="text-sm font-medium tabular-nums">{clock(frame)} / {clock(frames)}</span>
    </div>
  );
}
