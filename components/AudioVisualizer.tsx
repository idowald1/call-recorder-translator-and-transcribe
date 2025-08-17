import React, { useRef, useEffect } from 'react';
import { Theme } from '../types';

interface AudioVisualizerProps {
  stream: MediaStream | null;
  theme: Theme;
}

const getThemeColors = () => {
    const style = getComputedStyle(document.documentElement);
    return {
        primary: style.getPropertyValue('--primary-start').trim() || 'rgba(59, 130, 246, 0.7)',
        background: style.getPropertyValue('--background').trim() || '#0f172a',
    };
};

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ stream, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!stream || !canvasRef.current || stream.getAudioTracks().length === 0 || !stream.active) {
      return;
    }

    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const audioContext = new AudioContext();
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    
    source.connect(analyser);

    analyser.fftSize = 128;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d');
    const colors = getThemeColors();

    let isDrawing = true;

    const draw = () => {
      if (!isDrawing) return;
      animationFrameIdRef.current = requestAnimationFrame(draw);
      
      analyser.getByteFrequencyData(dataArray);

      if (canvasCtx) {
        canvasCtx.fillStyle = colors.background;
        canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength);
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = dataArray[i] / 2;
          
          canvasCtx.fillStyle = colors.primary;
          
          if (canvasCtx.roundRect) {
            canvasCtx.beginPath();
            canvasCtx.roundRect(x, canvas.height - barHeight, barWidth - 2, barHeight, [5, 5, 0, 0]);
            canvasCtx.fill();
          } else {
            // Fallback for older browsers
            canvasCtx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);
          }

          x += barWidth;
        }
      }
    };

    draw();

    return () => {
      isDrawing = false;
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      if (source) source.disconnect();
      if (analyser) analyser.disconnect();
      if (audioContext && audioContext.state !== 'closed') {
          audioContext.close();
      }
    };
  }, [stream, theme]); // theme dependency will re-read colors

  return <canvas ref={canvasRef} width="300" height="150" className="transition-opacity duration-300" />;
};

export default AudioVisualizer;
