
import { Recording } from '../types';

const VIDEO_WIDTH = 1280;
const VIDEO_HEIGHT = 720;
const FONT_SIZE = 48;
const LINE_HEIGHT = FONT_SIZE * 1.2;
const FONT_FAMILY = 'Inter, sans-serif';

// Utility to get theme-aware colors from CSS variables
const getThemeColors = () => {
    const style = getComputedStyle(document.documentElement);
    return {
        background: style.getPropertyValue('--background').trim() || '#0f172a',
        textPrimary: style.getPropertyValue('--text-primary').trim() || '#f1f5f9',
        textSecondary: style.getPropertyValue('--text-secondary').trim() || '#94a3b8',
        primary: style.getPropertyValue('--primary-start').trim() || '#3b82f6',
    };
};

// Canvas text wrapping utility
function wrapText(context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
    const words = text.split(' ');
    let line = '';
    const lines = [];

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = context.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
            lines.push(line);
            line = words[n] + ' ';
        } else {
            line = testLine;
        }
    }
    lines.push(line);

    // Adjust y to center the block of text vertically
    let currentY = y - ((lines.length - 1) * lineHeight) / 2;

    for (let i = 0; i < lines.length; i++) {
        context.fillText(lines[i].trim(), x, currentY);
        currentY += lineHeight;
    }
}

export const generateSubtitledVideo = (recording: Recording): Promise<Blob> => {
    return new Promise(async (resolve, reject) => {
        if (!recording.audioBase64) {
            return reject(new Error("Audio data is not available."));
        }
        if (!window.MediaRecorder) {
            return reject(new Error("Video recording is not supported in your browser."));
        }

        const colors = getThemeColors();

        // 1. Setup Canvas
        const canvas = document.createElement('canvas');
        canvas.width = VIDEO_WIDTH;
        canvas.height = VIDEO_HEIGHT;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return reject(new Error("Could not create canvas context."));
        }

        // 2. Setup Audio
        const audioContext = new AudioContext();
        const audioBlob = await fetch(`data:${recording.mimeType};base64,${recording.audioBase64}`).then(r => r.blob());
        const audioBuffer = await audioContext.decodeAudioData(await audioBlob.arrayBuffer());
        const audioSource = audioContext.createBufferSource();
        audioSource.buffer = audioBuffer;
        const audioDestination = audioContext.createMediaStreamDestination();
        audioSource.connect(audioDestination);
        
        // 3. Prepare Subtitles
        const sentences = recording.transcript.match(/[^.!?\n]+[.!?\n]*/g) || [recording.transcript];
        const totalWords = recording.transcript.trim().split(/\s+/).filter(Boolean).length;
        const subtitles = sentences.map(sentence => {
            const wordCount = sentence.trim().split(/\s+/).filter(Boolean).length;
            const duration = totalWords > 0 ? (wordCount / totalWords) * recording.duration : recording.duration;
            return { text: sentence.trim(), duration };
        }).filter(s => s.text.length > 0);
        
        // 4. Setup MediaRecorder
        const videoStream = canvas.captureStream(30); // 30 FPS
        const audioStream = audioDestination.stream;
        const combinedStream = new MediaStream([
            ...videoStream.getVideoTracks(),
            ...audioStream.getAudioTracks()
        ]);
        
        const mimeType = 'video/webm;codecs=vp9,opus';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
             return reject(new Error("The webm video format (VP9/Opus) is not supported on your browser."));
        }
        const recorder = new MediaRecorder(combinedStream, { mimeType });
        const chunks: Blob[] = [];

        recorder.ondataavailable = e => {
            if (e.data.size > 0) chunks.push(e.data);
        };
        recorder.onstop = () => {
            const videoBlob = new Blob(chunks, { type: mimeType.split(';')[0] });
            audioContext.close();
            resolve(videoBlob);
        };
        recorder.onerror = e => {
            audioContext.close();
            reject(new Error(`MediaRecorder error: ${(e as any).error?.name || 'Unknown error'}`));
        };

        // 5. Start Recording & Drawing Loop
        recorder.start();
        audioSource.start();

        let frame = 0;
        let animationFrameId: number;

        const animationLoop = () => {
            const elapsedTime = frame / 30; // 30fps

            if (elapsedTime > recording.duration + 0.5) { // Add a small buffer at the end
                if (recorder.state === "recording") {
                    recorder.stop();
                }
                cancelAnimationFrame(animationFrameId);
                return;
            }

            // A. Find current subtitle
            let cumulativeTime = 0;
            let currentSubtitleText = '';
            for (const sub of subtitles) {
                if (elapsedTime >= cumulativeTime && elapsedTime < cumulativeTime + sub.duration) {
                    currentSubtitleText = sub.text;
                    break;
                }
                cumulativeTime += sub.duration;
            }

            // B. Draw frame
            // Background
            ctx.fillStyle = colors.background;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Title
            ctx.fillStyle = colors.textPrimary;
            ctx.font = `bold 40px ${FONT_FAMILY}`;
            ctx.textAlign = 'center';
            ctx.fillText(recording.title, canvas.width / 2, 100);

            // Subtitle
            if (currentSubtitleText) {
                ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;
                wrapText(ctx, currentSubtitleText, canvas.width / 2, canvas.height - 150, canvas.width - 200, LINE_HEIGHT);
            }

            // Progress bar
            const progress = recording.duration > 0 ? elapsedTime / recording.duration : 0;
            const barWidth = canvas.width - 200;
            ctx.fillStyle = colors.textSecondary;
            ctx.fillRect(100, canvas.height - 50, barWidth, 4);
            ctx.fillStyle = colors.primary;
            ctx.fillRect(100, canvas.height - 50, barWidth * progress, 4);
            
            frame++;
            animationFrameId = requestAnimationFrame(animationLoop);
        };

        animationLoop();
    });
};
