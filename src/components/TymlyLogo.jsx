function TymlyLogo({ className = 'tymly-logo' }) {
    return (
        <svg
            viewBox="0 0 64 64"
            className={className}
            fill="currentColor"
            shapeRendering="crispEdges"
            aria-hidden="true"
        >
            {/* Upper half */}
            <g>
                <rect x="9" y="4" width="46" height="5" />
                <rect x="14" y="9" width="36" height="5" />
                <rect x="14" y="14" width="5" height="5" />
                <rect x="45" y="14" width="5" height="5" />
                <rect x="19" y="19" width="5" height="5" />
                <rect x="40" y="19" width="5" height="5" />
                <rect x="24" y="24" width="5" height="5" />
                <rect x="35" y="24" width="5" height="5" />
                <rect x="29" y="29" width="6" height="5" />
            </g>

            {/* Lower half */}
            <g transform="translate(0 63) scale(1 -1)">
                <rect x="9" y="4" width="46" height="5" />
                <rect x="14" y="9" width="36" height="5" />
                <rect x="14" y="14" width="5" height="5" />
                <rect x="45" y="14" width="5" height="5" />
                <rect x="19" y="19" width="5" height="5" />
                <rect x="40" y="19" width="5" height="5" />
                <rect x="24" y="24" width="5" height="5" />
                <rect x="35" y="24" width="5" height="5" />
                <rect x="29" y="29" width="6" height="5" />
            </g>

            {/* Pixel face */}
            <g>
                <rect x="26" y="15" width="4" height="4" />
                <rect x="34" y="15" width="4" height="4" />
                <rect x="30" y="20" width="4" height="4" />
            </g>
        </svg>
    );
}

export default TymlyLogo;
