import React, { useMemo } from 'react';
import {
    AbsoluteFill,
    interpolate,
    random,
    spring,
    useCurrentFrame,
    useVideoConfig,
    Easing,
} from 'remotion';

const PARTICLE_COUNT = 60;

// Disney-inspired "Castle Arc" animation
const CastleArc: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    // Animation from 0.2s to 1.2s
    const startFrame = 6;
    const duration = 30;

    const arcProgress = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.bezier(0.4, 0, 0.2, 1),
    });

    if (frame < startFrame || frame > startFrame + duration + 10) return null;

    // Draw an arc over the text
    const centerX = width / 2;
    const centerY = height / 2 + 50;
    const radius = 350;

    const currentAngle = interpolate(arcProgress, [0, 1], [Math.PI, 0]);
    const x = centerX + Math.cos(currentAngle) * radius;
    const y = centerY - Math.sin(currentAngle) * radius;

    const opacity = interpolate(arcProgress, [0, 0.1, 0.8, 1], [0, 1, 1, 0]);

    return (
        <div
            style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 12,
                height: 12,
                backgroundColor: '#FFF59D',
                borderRadius: '50%',
                boxShadow: '0 0 20px #FFD700, 0 0 40px #FFFFFF',
                opacity,
                transform: 'translate(-50%, -50%)',
            }}
        />
    );
};

const Sparkle: React.FC<{ index: number }> = ({ index }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const seed = useMemo(() => index * 123.456, [index]);
    const angle = random(seed) * Math.PI * 2;
    const distance = random(seed + 1) * 400 + 50;

    const startFrame = random(seed + 2) * 20 + 8;

    const progress = spring({
        frame: frame - startFrame,
        fps,
        config: {
            damping: 15,
            stiffness: 80,
            mass: 0.5,
        },
        durationInFrames: 50,
    });

    const x = Math.cos(angle) * distance * progress;
    const y = Math.sin(angle) * distance * progress;
    const opacity = interpolate(progress, [0, 0.1, 0.7, 1], [0, 1, 1, 0]);
    const scale = interpolate(progress, [0, 0.5, 1], [0, 1.2, 0]);
    const rotate = interpolate(progress, [0, 1], [0, 720]);

    const colors = ['#FFD700', '#B3E5FC', '#F8BBD0', '#FFFFFF'];
    const color = colors[Math.floor(random(seed + 3) * colors.length)];

    return (
        <div
            style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: random(seed + 4) * 8 + 4,
                height: random(seed + 4) * 8 + 4,
                backgroundColor: color,
                clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)', // Star shape
                boxShadow: `0 0 10px ${color}`,
                transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale}) rotate(${rotate}deg)`,
                opacity,
            }}
        />
    );
};

export const KineticTypography: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps, width } = useVideoConfig();

    // Entrance
    const entranceProgress = spring({
        frame,
        fps,
        config: { damping: 12, stiffness: 90, mass: 1 },
        durationInFrames: 35,
    });

    const entranceScale = interpolate(entranceProgress, [0, 1], [0.5, 1.0]);
    const entranceOpacity = interpolate(entranceProgress, [0, 1], [0, 1]);

    // Movement
    const slowZoom = interpolate(frame, [35, 75], [1.0, 1.05], { extrapolateRight: 'clamp' });

    // Exit
    const exitProgress = spring({
        frame: frame - 75,
        fps,
        config: { stiffness: 200, damping: 25 },
        durationInFrames: 15,
    });

    const exitTranslateX = interpolate(exitProgress, [0, 1], [0, width]);
    const exitOpacity = interpolate(exitProgress, [0, 1], [1, 0]);

    let scale = frame <= 35 ? entranceScale : slowZoom;
    let opacity = frame <= 75 ? entranceOpacity : exitOpacity;

    const textGlow = interpolate(entranceProgress, [0.4, 0.8], [0, 50]);

    return (
        <AbsoluteFill
            style={{
                backgroundColor: '#0a0a1a', // Darker navy for a magical night feel
                justifyContent: 'center',
                alignItems: 'center',
                overflow: 'hidden',
            }}
        >
            {/* Background Stars (Disney Magic) */}
            <AbsoluteFill>
                {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
                    <Sparkle key={i} index={i} />
                ))}
            </AbsoluteFill>

            {/* Iconic Disney-style Arc */}
            <CastleArc />

            <div
                style={{
                    color: '#F5F5F5',
                    fontSize: 160,
                    fontWeight: 900,
                    fontFamily: '"Palatino Linotype", "Book Antiqua", Palatino, serif', // More classical/magical font
                    letterSpacing: '0.1em',
                    textAlign: 'center',
                    transform: `scale(${scale}) translateX(${exitTranslateX}px)`,
                    opacity: opacity,
                    textShadow: `0 0 ${textGlow}px rgba(179, 229, 252, 0.6), 0 5px 15px rgba(0,0,0,0.8)`,
                    zIndex: 10,
                }}
            >
                TOPFORM
            </div>
        </AbsoluteFill>
    );
};
