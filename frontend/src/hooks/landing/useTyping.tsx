import { useState, useEffect } from 'react';

interface UseTypingOptions {
    text: string;
    speed?: number; // 각 글자 타이핑 속도 (ms)
}

export function useTyping({ text, speed = 100 }: UseTypingOptions) {
    const [displayText, setDisplayText] = useState('');

    useEffect(() => {
        if (displayText.length < text.length) {
            const timeout = setTimeout(() => {
                setDisplayText(text.slice(0, displayText.length + 1));
            }, speed);
            return () => clearTimeout(timeout);
        }
    }, [displayText, text, speed]);

    return displayText;
}

