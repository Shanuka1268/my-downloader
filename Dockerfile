# Node.js පාවිච්චි කරනවා
FROM node:18-slim

# සර්වර් එකට අවශ්‍ය python, ffmpeg සහ yt-dlp ඉන්ස්ටෝල් කිරීම
RUN apt-get update && \
    apt-get install -y python3 python3-pip ffmpeg curl && \
    curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp && \
    chmod a+rx /usr/local/bin/yt-dlp

# වැඩ කරන තැන (App folder)
WORKDIR /usr/src/app

# Dependencies ඉන්ස්ටෝල් කිරීම
COPY package*.json ./
RUN npm install

# ඉතිරි කෝඩ් එක කොපි කිරීම
COPY . .

# සර්වර් එකේ පෝට් එක
EXPOSE 4000

# සර්වර් එක ස්ටාර්ට් කරන විධානය
CMD ["node", "server.js"]   