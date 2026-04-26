// මේකෙන් ලෝකල් ද නැත්නම් ඔන්ලයින් ද කියලා ඔටෝම හොයාගන්නවා
const API_BASE = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost" 
    ? "http://localhost:4000" 
    : "";

const urlInput = document.getElementById('urlInput');

urlInput.addEventListener('input', () => {
    const url = urlInput.value.trim();
    if (url.includes('http')) {
        fetchVideoInfo(url);
    }
});

async function fetchVideoInfo(url) {
    const wrapper = document.getElementById('mainWrapper');
    const loader = document.getElementById('loader');
    const resultArea = document.getElementById('result-area');
    const thumb = document.getElementById('vThumb');
    
    thumb.src = ''; 
    loader.classList.remove('hidden');
    resultArea.style.display = 'none';

    try {
        const response = await fetch(`${API_BASE}/info?url=${encodeURIComponent(url)}`);
        const data = await response.json();

        if (data.error) throw new Error();

        wrapper.classList.add('active');
        resultArea.style.display = 'block';

        document.getElementById('vTitle').innerText = data.title;
        thumb.src = data.thumbnail;
        document.getElementById('vAuthor').innerText = data.author;
        document.getElementById('vViews').innerText = data.views;
        document.getElementById('vDuration').innerText = data.duration;
        document.getElementById('vSite').innerText = data.site;

        // Video Buttons
        const videoDiv = document.getElementById('video-formats');
        videoDiv.innerHTML = '';
        data.videoFormats.forEach(f => {
            const btn = document.createElement('div');
            btn.className = 'q-btn';
            btn.innerHTML = `${f.height}p`;
            btn.onclick = () => startDownload(url, f.format_id, data.title, 'video');
            videoDiv.appendChild(btn);
        });

        // Audio Button
        const audioDiv = document.getElementById('audio-formats');
        audioDiv.innerHTML = `<button class="audio-btn" onclick="startDownload('${url}', '${data.audioFormatId}', '${data.title.replace(/'/g, "")}', 'audio')">🎵 Download MP3 with Image</button>`;

        loader.classList.add('hidden');

    } catch (e) {
        loader.classList.add('hidden');
        alert("ලින්ක් එකේ අවුලක් තියෙනවා හෝ සර්වර් එක ඕෆ් කරලා!");
    }
}

function startDownload(url, formatId, title, type) {
    const dUrl = `${API_BASE}/download?url=${encodeURIComponent(url)}&formatId=${formatId}&title=${encodeURIComponent(title)}&type=${type}`;
    
    // Download එක පටන් ගන්න ඉඩ දීම
    window.location.assign(dUrl);

    document.getElementById('status-box').style.display = 'block';
    document.getElementById('status-text').innerText = `✅ ${type.toUpperCase()} බාගත වීම ආරම්භ වුණා!`;

    setTimeout(resetUI, 12000); 
}

function resetUI() {
    document.getElementById('mainWrapper').classList.remove('active');
    document.getElementById('result-area').style.display = 'none';
    document.getElementById('status-box').style.display = 'none';
    urlInput.value = '';
    document.getElementById('vThumb').src = '';
}