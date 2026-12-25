# Course and activity format · v1

Use UTF-8. [Complete example](../site/example/course.json).

~~~json
{
  "version": 1,
  "id": "interview",
  "title": "面接",
  "tracks": [{
    "id": "intro",
    "chapter": "01",
    "topic": "自己紹介",
    "title": "挨拶",
    "audio": "greeting.wav",
    "refs": ["notes.pdf", "page.png"],
    "lines": [{
      "text": "こんにちは。",
      "kana": "こんにちは。",
      "translation": "你好。",
      "speaker": "A",
      "start": null,
      "end": null
    }]
  }]
}
~~~

- A course needs a stable ID, title and 1–1,000 tracks. Each track needs a unique ID, chapter and title. Use 1–96 ASCII letters, digits, dashes or underscores for IDs. Avoid JavaScript object member names. The bundled course uses `starter`. Legacy imports use `offline-v1`.
- Use unique local filenames within a course. Never specify directories, absolute paths or URLs. Select the JSON and matching files together. The same filename in two tracks refers to one shared file. Replacing it affects both. Supported file extensions include MP3, WAV, M4A, AAC, OGG, Opus, FLAC, MP4, WebM, JPEG, PNG, WebP, AVIF, GIF and PDF. Actual decoding depends on the browser. Built-in PDF viewing varies. Use the open link if needed.
- Each track can have up to 5,000 lines. Boundaries are seconds from the beginning. Leave unknown times null. An end requires a start. Ordered intervals must not overlap. Playback of a single sentence needs both times. Press the pencil, pause or seek, then use the waveform icons to copy current times. The editor accepts decimal seconds. Extremely short intervals may not play accurately. Kana and translations are entered manually.
- Track text files can be JSON arrays, objects with a lines array, or UTF-8 TXT and Markdown with one line per cue. Optional tab-separated columns are text, kana, translation, speaker. Markdown headings and bullet markers are stripped. HTML is never executed. Use ordered, non-overlapping SRT or WebVTT cues. A simple LRC ends each line at the next tag. Its last end stays unknown. Text and JSON files must be below 12 MB.
- Legacy folder import reads tracks.json and track-text.json plus their locally matched files. It keeps translation blocks separate without inventing cue alignment or timestamps. Chapter numbers and unpaired speaker text are retained. No HTML or temporary audio fragments are imported.
- Export each course separately. Media is deliberately omitted. Save your source files alongside the configuration. Restore using the same IDs and filenames before importing activity. Reimporting a matching configuration after confirmation replaces its edits. Replacing media does not retime the text.
- Activity JSON has version 1, records keyed by courseID/trackID, days keyed by local YYYY-MM-DD and history with key and epoch-millisecond time. Each record contains position, seconds, count, done and star. Position is media time. Study seconds are measured during original playback, irrespective of speed. Count measures play starts including resume. Manual completion is independent. History retains 200 starts and displays the latest 30. Daily cells represent zero, under two minutes, two to fifteen minutes or fifteen minutes and over. Restoring replaces activity after confirmation. Preferences and voice recordings are excluded.
- A–B and sentence loops use browser media events and animation frames. Precision can fall in background tabs. Long files above 8 MB or four minutes use the seek rail without decoded peaks. Audio is loaded for the selected track only.
