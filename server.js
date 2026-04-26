const express = require('express');
const cors = require('cors');
const { exec, spawn } = require('child_process');
const path = require('path');
const app = express();

// වැදගත්ම දේ: Port 5500 එකෙන් එන requests වලට ඉඩ දීම (CORS)
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const ytDlpPath = process.platform === 'win32' ? path.join(__dirname, 'yt-dlp.exe') : 'yt-dlp';

app.get('/info', (req, res) => {
    const videoURL = req.query.url;
    if (!videoURL) return res.status(400).json({ error: 'URL required' });

    const command = `"${ytDlpPath}" --no-playlist --no-warnings -j "${videoURL}"`;

    exec(command, { maxBuffer: 1024 * 1024 * 20 }, (error, stdout) => {
        if (error) {
            console.error("yt-dlp Error:", error);
            return res.status(500).json({ error: 'Failed' });
        }
        try {
            const info = JSON.parse(stdout);
            const videoFormats = info.formats.filter(f => 
                f.vcodec !== 'none' && f.acodec !== 'none' && (f.ext === 'mp4' || f.container === 'mp4')
            ).map(f => ({ format_id: f.format_id, height: f.height }));

            const uniqueVideo = videoFormats.filter((v, i, a) => a.findIndex(t => t.height === v.height) === i).sort((a, b) => parseInt(b.height) - parseInt(a.height));
            const audioObj = info.formats.filter(f => f.vcodec === 'none' && f.acodec !== 'none').sort((a, b) => (b.abr || 0) - (a.abr || 0))[0];

            res.json({
                title: info.title,
                thumbnail: info.thumbnail,
                author: info.uploader || info.channel,
                views: info.view_count ? info.view_count.toLocaleString() : "N/A",
                duration: info.duration_string || "N/A",
                site: info.extractor_key ? info.extractor_key.toUpperCase() : "VIDEO",
                videoFormats: uniqueVideo,
                audioFormatId: audioObj ? audioObj.format_id : 'bestaudio'
            });
        } catch (e) { res.status(500).json({ error: 'Parse error' }); }
    });
});

app.get('/download', (req, res) => {
    const { url, formatId, title, type } = req.query;
    const encodedTitle = encodeURIComponent(title.replace(/[\\/:*?"<>|]/g, ""));
    const ext = type === 'audio' ? 'mp3' : 'mp4';

    res.setHeader('Content-Disposition', `attachment; filename="file.${ext}"; filename*=UTF-8''${encodedTitle}.${ext}`);
    res.setHeader('Content-Type', type === 'audio' ? 'audio/mpeg' : 'video/mp4');

    const dl = spawn(ytDlpPath, [
        '--no-playlist',
        '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        '-f', formatId,
        '--no-part',
        '-o', '-', 
        url
    ]);

    dl.stdout.pipe(res);
    req.on('close', () => dl.kill());
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));