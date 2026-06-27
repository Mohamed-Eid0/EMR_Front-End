import { useEffect, useState } from 'react';
import './CircularProgress.css';

const CircularProgress = ({ completed, total, size = 200, strokeWidth = 20 }) => {
    const [animatedCompleted, setAnimatedCompleted] = useState(0);

    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    const incomplete = total - completed;

    useEffect(() => {
        // Animate the progress
        const timer = setTimeout(() => {
            setAnimatedCompleted(completed);
        }, 100);
        return () => clearTimeout(timer);
    }, [completed]);

    const animatedPercentage = total > 0 ? (animatedCompleted / total) * 100 : 0;
    const completedOffset = circumference - (animatedPercentage / 100) * circumference;

    return (
        <div className="circular-progress-container">
            <svg width={size} height={size} className="circular-progress-svg">
                {/* Background circle */}
                <circle
                    className="circle-background"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                />

                {/* Incomplete segment (orange) */}
                <circle
                    className="circle-incomplete"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={0}
                />

                {/* Completed segment (green) */}
                <circle
                    className="circle-completed"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={completedOffset}
                    style={{
                        transition: 'stroke-dashoffset 1.5s ease-in-out',
                    }}
                />

                {/* Center text */}
                <text
                    x="50%"
                    y="50%"
                    className="circle-text"
                    dominantBaseline="middle"
                    textAnchor="middle"
                >
                    <tspan className="circle-percentage">{Math.round(percentage)}%</tspan>
                    <tspan x="50%" dy="1.2em" className="circle-label">Complete</tspan>
                </text>
            </svg>

            <div className="progress-legend">
                <div className="legend-item">
                    <span className="legend-dot completed"></span>
                    <span className="legend-text">Completed: {completed}</span>
                </div>
                <div className="legend-item">
                    <span className="legend-dot incomplete"></span>
                    <span className="legend-text">Incomplete: {incomplete}</span>
                </div>
            </div>
        </div>
    );
};

export default CircularProgress;
