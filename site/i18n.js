const entries = `
library|课程库|コース一覧|Library
practice|练习室|練習室|Practice
study|学习记录|学習記録|Activity
add|添加资料|教材を追加|Add materials
help|快捷键|ショートカット|Shortcuts
theme|切换配色|配色を切り替え|Toggle theme
lang|界面语言|表示言語|Interface language
course|课程|コース|Course
newCourse|新建课程|新規コース|New course
chapter|章节|チャプター|Chapter
topic|主题|テーマ|Topic
title|音轨名称|トラック名|Track name
search|搜索音轨或主题|トラック・テーマ検索|Search tracks or topics
all|全部|すべて|All
filter|筛选|絞り込み|Filter
status|状态|状態|Status
done|已完成|完了|Completed
todo|未完成|未完了|Incomplete
star|收藏|お気に入り|Favorites
complete|标为完成|完了にする|Mark complete
edit|编辑|編集|Edit
listen|听力|リスニング|Listen
read|阅读|リーディング|Read
shadow|影子跟读|シャドーイング|Shadowing
play|播放|再生|Play
pause|暂停|一時停止|Pause
prev|上一轨|前のトラック|Previous track
next|下一轨|次のトラック|Next track
back|快退 5 秒|5 秒戻る|Back 5 seconds
forward|快进 5 秒|5 秒進む|Forward 5 seconds
rate|语速|再生速度|Speed
single|单曲播放|1 曲再生|Play once
loop|单曲循环|1 曲リピート|Repeat track
auto|连续播放|連続再生|Continue
policy|播放方式|再生方法|Playback
ab|区间循环|区間リピート|A–B loop
pointA|设置起点|開始点を設定|Set start
pointB|设置终点|終了点を設定|Set end
clear|清除区间|区間解除|Clear range
seek|播放位置|再生位置|Seek
transcript|练习文本|練習テキスト|Transcript
text|原文|原文|Original
kana|假名|読み方|Kana
translation|译文|訳文|Translation
speaker|说话人|話者|Speaker
refs|参考资料|参考資料|Reference
record|录音|録音|Record
stop|停止录音|録音を停止|Stop recording
mine|我的录音|自分の録音|My take
compare|原音 → 录音|お手本 → 録音|Original → take
private|录音仅保留在本标签页，刷新后清除。|録音は再読み込みで消えます。|Recordings stay in this tab until reload.
repeat|单句循环|文のリピート|Repeat sentence
line|播放本句|この文を再生|Play sentence
newLine|添加句子|文を追加|Add sentence
start|开始（秒）|開始（秒）|Start (s)
end|结束（秒）|終了（秒）|End (s)
now|取当前时间|現在の位置|Use playhead
remove|移除本句|文を削除|Remove line
save|保存|保存|Save
cancel|取消|キャンセル|Cancel
close|关闭|閉じる|Close
empty|没有匹配的音轨|該当するトラックなし|No matching tracks
silent|听力模式已隐藏文字|リスニング中はテキストを非表示|Transcript hidden in listening mode
reveal|显示文本|テキストを表示|Show transcript
noText|暂无可显示的文本，请编辑或开启显示选项。|表示できる文がありません。編集または表示設定を確認してください。|No visible text. Edit or change display options.
untimed|本句未分段，请编辑起止时间。|開始と終了の時刻を設定してください。|Set start and end times to play this line.
loading|正在载入…|読み込み中…|Loading…
missing|缺少音频，请编辑音轨并关联本地文件。|編集から音声ファイルを選択してください。|No audio. Attach a file via Edit.
badAudio|无法播放，请检查音频格式或再次点击播放。|形式を確認し、もう一度再生してください。|Check the audio format or press play again.
badMic|无法录音。请在 HTTPS 或 localhost 下允许麦克风权限。|HTTPS または localhost でマイクを許可してください。|Enable microphone access on HTTPS or localhost.
badFile|导入失败，请检查文件、格式、重复文件名或时间顺序。|ファイル形式、同名ファイル、時間順を確認してください。|Check formats, duplicate filenames and time ranges.
badRange|终点须晚于起点，且区间不得越界或重叠。|範囲の前後、長さ、重複を確認してください。|Check order, duration and overlapping ranges.
storage|本地存储不可用或空间不足，未能持久保存。请导出备份。|保存できません。空き容量を確認し、バックアップしてください。|Storage unavailable or full. Export a backup.
saved|已保存到本机|端末に保存しました|Saved locally
local|仅保存在本机|この端末にのみ保存|Stored on this device
track|音轨|トラック|Track
addTrack|添加音轨|トラック追加|Add track
config|导入课程|コースを読み込む|Import course
exportCourse|导出课程配置|コース設定を書き出す|Export course JSON
legacy|旧版文件夹|旧版フォルダ|Legacy folder
legacyHelp|选择解压后的离线版文件夹。只读取课程 JSON、音频和图片，不执行 HTML。|解凍した旧版フォルダを選択。教材 JSON、音声、画像のみ読みます。|Choose the extracted offline folder. Only JSON, audio and images are read.
media|本地音频|音声ファイル|Audio file
attach|参考资料（图片或 PDF）|資料（画像・PDF）|Images or PDFs
subtitle|文本或字幕|テキスト・字幕|Text or subtitles
replace|导入将替换同 ID 的配置或记录，是否继续？|同じ ID の設定または記録を上書きしますか？|Replace matching configuration or records?
replaceText|替换本轨的全部句子？|このトラックの全文を置き換えますか？|Replace all sentences on this track?
configHelp|同时选择课程 JSON 与原始媒体文件。仅导出配置，不含媒体。|コース JSON と元のメディアを一緒に選択。設定にはメディアを含みません。|Select the course JSON and matching local files together. Media is excluded from exports.
history|最近练习|最近の練習|Recent practice
count|练习次数|練習回数|Plays
time|累计学习|総学習時間|Study time
heat|近 12 周|過去 12 週間|Last 12 weeks
export|导出进度|進捗を書き出す|Export progress
restore|恢复进度|進捗を復元|Restore progress
confirmRestore|用备份替换全部学习记录？|すべての学習記録を上書きしますか？|Replace all study records from backup?
noHistory|开始播放后会在这里显示练习记录。|再生するとここに記録されます。|Play a track to see your history here.
open|打开|開く|Open
speedKeys|减速 / 加速|遅く / 速く|Slower / faster
switch|切换音轨|トラック切替|Switch tracks
segment|标注与编辑|区間とテキスト|Timing & text
tip|留空表示未标注。可在此播放、暂停或拖动，再取当前时间。|未設定は空欄。再生位置を動かして時刻を取得できます。|Leave unknown times blank. Seek or pause here to capture the playhead.
zoom|缩放|ズーム|Zoom
ear|听原音|お手本を聞く|Listen to original
interval|循环区间过短或无效|区間が短すぎるか無効です|Invalid or very short loop
deleteAsk|确认删除这一句？|この文を削除しますか？|Remove this sentence?
noRefs|请通过编辑添加图片或 PDF。|編集から画像または PDF を追加できます。|Attach images or PDFs via Edit.
`
  .trim()
  .split("\n")
  .map((row) => row.split("|"));
export const languages = ["zh-CN", "ja", "en"];
export const dictionaries = languages.map((_, i) =>
  Object.fromEntries(entries.map((row) => [row[0], row[i + 1]])),
);
