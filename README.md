# kreyator-explainer

Package of agent skills for short explainer videos (Instagram Reels, TikTok, YouTube Shorts). `kreyator-explainer` is the package (plugin) name. It holds four skills, one per style:

| Skill | Style | Look |
|---|---|---|
| [`kreyator-biografi`](skills/kreyator-biografi/) | Biografi editorial | 9:16 motion graphic: photo cards, Anton tags, wipes, burn-in subtitles. 75 s, ElevenLabs VO in one take, fast "Group C" render. |
| [`kreyator-vox-explainer`](skills/kreyator-vox-explainer/) | Vox paper collage | 9:16 newsprint collage: torn paper, cards, stamps, tape, paper wipes, synthetic music with ducking. 75 s, ElevenLabs VO tightened or stretched automatically. Group C render. |
| [`kreyator-whiteboard`](skills/kreyator-whiteboard/) | Whiteboard | Dry-erase marker on a glossy board. Currently only `SKILL.md`, see the note below. |
| [`motion-explainer`](skills/motion-explainer/) | Flat motion graphic | 9:16 flat illustrations drawn in code, Anton headlines, teal accent, word-highlight subtitles. Length follows the voice-over. @napi-rs/canvas + ffmpeg, no browser. |

> **Note on `kreyator-whiteboard`:** its `SKILL.md` expects the libraries, templates and scripts to be fetched from `dionfananie/whiteboard-explainer`, which now redirects to this repository. Those files are no longer in the current tree (they remain in git history, last present in commit `42dd7f4` under `skills/whiteboard-explainer/`), so this skill does not run from a fresh clone.

## Examples

Real outputs made with these styles (downscaled to 540×960 for the repo). Click a preview to open the MP4.

| Biografi editorial | Vox paper collage | Whiteboard | Flat motion graphic |
|---|---|---|---|
| [![Biografi example](docs/examples/biografi-pandji.gif)](docs/examples/biografi-pandji.mp4) | [![Vox example](docs/examples/vox-kelas-menengah.gif)](docs/examples/vox-kelas-menengah.mp4) | [![Whiteboard example](docs/examples/whiteboard-rp1-miliar.gif)](docs/examples/whiteboard-rp1-miliar.mp4) | [![Motion example](docs/examples/motion-bau-badan.gif)](docs/examples/motion-bau-badan.mp4) |
| **Pandji Pragiwaksono**. 75 s, ElevenLabs VO. | **Kelas menengah turun kasta**. 75 s POC, no VO. | **Rp1 miliar tanpa kerja**. 66.5 s, ElevenLabs VO. | **Kenapa orang diam saja kalau kamu bau badan?** 68 s, music and subtitles only in the repo copy. |
| [MP4](docs/examples/biografi-pandji.mp4) · [Cover](docs/examples/biografi-pandji-cover.jpg) | [MP4](docs/examples/vox-kelas-menengah.mp4) · [Cover](docs/examples/vox-kelas-menengah-cover.jpg) | [MP4](docs/examples/whiteboard-rp1-miliar.mp4) · [Cover](docs/examples/whiteboard-rp1-miliar-cover.jpg) | [MP4](docs/examples/motion-bau-badan.mp4) · [Cover](docs/examples/motion-bau-badan-cover.jpg) |

Photo credits in the biografi example: Najwa Shihab/Wikimedia Commons (CC BY 3.0), Jawa Pos, via Malay Mail. These are shown on screen.

## Install

```bash
npx skills add dionfananie/kreyator-explainer
# or, in Claude Code
/plugin marketplace add dionfananie/kreyator-explainer
/plugin install kreyator-explainer
```

Requirements:

- Node 18+, ffmpeg/ffprobe, and Chrome or Chromium (not needed for motion-explainer).
- The scripts look for the WinGet ffmpeg under `%LOCALAPPDATA%`. Override with `FFMPEG` or `FFMPEG_DIR`.
- kreyator-biografi: copy `skills/kreyator-biografi/scripts/` to `tools/groupc/` and run `npm install`.
- kreyator-vox-explainer: copy `skills/kreyator-vox-explainer/scripts/` to `tools/vox/` and run `npm install`. `build-one.sh` runs in WSL with Windows node and ffmpeg.
- motion-explainer: run `npm install` in a copy of `skills/motion-explainer/motion/scripts/`.
- ElevenLabs access for the voice-over (biografi and vox).

Full steps are in each skill's `SKILL.md`. No skill publishes or schedules anything on its own.

## Layout

```
.claude-plugin/              package manifest
skills/
  kreyator-biografi/         SKILL.md, scripts/, references/, assets/
  kreyator-vox-explainer/    SKILL.md, scripts/, references/, assets/
  kreyator-whiteboard/       SKILL.md
  motion-explainer/          SKILL.md, styles/, motion/
docs/examples/               example videos, GIF previews and covers
```

## Credits and licenses

- Biografi and motion fonts: Anton and Inter via @fontsource (SIL OFL 1.1).
- motion-explainer: workflow inspired by the `long-form-motion-graphic-by-nalarka` skill (its text and files are not included).
- Photos used in videos come from Wikimedia Commons or the source articles. Credit them on screen and in the caption.
