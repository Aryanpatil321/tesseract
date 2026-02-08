import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';

interface VoiceRecorderProps {
    onRecordingComplete: (file: File) => void;
    isTyping?: boolean;
}

export function VoiceRecorder({ onRecordingComplete, isTyping }: VoiceRecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const file = new File([blob], `voice_input_${Date.now()}.webm`, { type: 'audio/webm' });
                onRecordingComplete(file);

                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (err) {
            console.error('Error accessing microphone:', err);
            alert('Could not access microphone. Please check permissions.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="flex items-center gap-2">
            {isRecording ? (
                <div className="flex items-center gap-3 px-3 py-1.5 bg-red-500/10 border border-red-500/30 rounded-xl animate-pulse">
                    <span className="w-2 h-2 bg-red-500 rounded-full" />
                    <span className="text-[10px] font-bold text-red-500 font-mono">{formatTime(recordingTime)}</span>
                    <button
                        onClick={stopRecording}
                        className="p-1 hover:bg-red-500/20 rounded-md transition-colors"
                        title="Stop Recording"
                    >
                        <Square size={14} className="text-red-500 fill-red-500" />
                    </button>
                </div>
            ) : (
                <button
                    onClick={startRecording}
                    disabled={isTyping}
                    className="p-2.5 text-text-secondary hover:text-primary hover:bg-primary/10 rounded-xl transition-all disabled:opacity-50"
                    title="Speak to Generate Tasks"
                >
                    <Mic size={20} />
                </button>
            )}
        </div>
    );
}
