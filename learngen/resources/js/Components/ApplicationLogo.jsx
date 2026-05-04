export default function CubeLogo({ size = 600, showRings = true, showTagline = false }) {
    const cx = size / 2;
    const cy = size / 2;
    const scale = size / 360;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>

            {/* Orbit rings*/}
            {showRings && (
                <div style={{ position: 'relative', width: size, height: size }}>
                    <div style={{
                        position: 'absolute',
                        top: '50%', left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: size * 0.78,
                        height: size * 0.78,
                        borderRadius: '50%',
                        border: '1px solid rgba(155,111,212,0.15)',
                        pointerEvents: 'none',
                    }} />
                    <div style={{
                        position: 'absolute',
                        top: '50%', left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: size,
                        height: size,
                        borderRadius: '50%',
                        border: '1px dashed rgba(155,111,212,0.08)',
                        pointerEvents: 'none',
                    }} />
                    <CubeSVG size={size} />
                </div>
            )}

            {!showRings && <CubeSVG size={size} />}

            {showTagline && (
                <p style={{
                    fontFamily: 'var(--font-display, "Playfair Display", serif)',
                    fontSize: 13,
                    letterSpacing: '4px',
                    color: 'rgba(224,200,255,0.30)',
                    textTransform: 'uppercase',
                }}>
                    Knowledge, structured.
                </p>
            )}
        </div>
    );
}

/*svg*/
function CubeSVG({ size }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 360 360"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ display: 'block' }}
        >
            <defs>
                <radialGradient id="lg-ambient" cx="50%" cy="50%" r="50%">
                    <stop offset="0%"   stopColor="#9B6FD4" stopOpacity="0.4"/>
                    <stop offset="100%" stopColor="#432866" stopOpacity="0"/>
                </radialGradient>
                <radialGradient id="lg-shadow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%"   stopColor="#432866" stopOpacity="0.55"/>
                    <stop offset="100%" stopColor="#432866" stopOpacity="0"/>
                </radialGradient>

                <style>{`
                    /* Float */
                    @keyframes lg-float {
                        0%, 100% { transform: translateY(0px); }
                        50%       { transform: translateY(-14px); }
                    }
                    /* Faces */
                    @keyframes lg-face1 {
                        0%, 100% { opacity: .20; }
                        50%       { opacity: .50; }
                    }
                    @keyframes lg-face2 {
                        0%, 100% { opacity: .40; }
                        50%       { opacity: .15; }
                    }
                    /* Edges */
                    @keyframes lg-edge1 {
                        0%, 100% { opacity: .50; }
                        50%       { opacity: 1; }
                    }
                    @keyframes lg-edge2 {
                        0%, 100% { opacity: .80; }
                        50%       { opacity: .20; }
                    }
                    @keyframes lg-edge3 {
                        0%, 100% { opacity: .40; }
                        50%       { opacity: .90; }
                    }
                    /* Corner dots */
                    @keyframes lg-k1 {
                        0%, 100% { r: 6;   opacity: 1; }
                        50%       { r: 3.5; opacity: .20; }
                    }
                    @keyframes lg-k2 {
                        0%, 100% { r: 5;   opacity: .70; }
                        50%       { r: 7;   opacity: 1; }
                    }
                    @keyframes lg-k3 {
                        0%, 100% { r: 6;   opacity: 1; }
                        50%       { r: 3.5; opacity: .20; }
                    }
                    /* Center vertex */
                    @keyframes lg-center {
                        0%, 100% { opacity: .90; r: 9; }
                        50%       { opacity: 1;   r: 11; }
                    }
                    /* Ground shadow */
                    @keyframes lg-shadow-pulse {
                        0%, 100% { rx: 80; opacity: .30; }
                        50%       { rx: 62; opacity: .12; }
                    }
                    /* Ambient glow */
                    @keyframes lg-ambient-pulse {
                        0%, 100% { opacity: .30; }
                        50%       { opacity: .55; }
                    }

                    .lg-float    { animation: lg-float         4.2s ease-in-out infinite;
                                   transform-origin: 180px 180px; }
                    .lg-face1    { animation: lg-face1          3.3s ease-in-out infinite; }
                    .lg-face2    { animation: lg-face2          3.3s ease-in-out infinite .65s; }
                    .lg-edge1    { animation: lg-edge1          2.6s ease-in-out infinite; }
                    .lg-edge2    { animation: lg-edge2          3.1s ease-in-out infinite .45s; }
                    .lg-edge3    { animation: lg-edge3          2.9s ease-in-out infinite .9s; }
                    .lg-k1       { animation: lg-k1             2.5s ease-in-out infinite; }
                    .lg-k2       { animation: lg-k2             3.1s ease-in-out infinite .55s; }
                    .lg-k3       { animation: lg-k3             3.7s ease-in-out infinite 1.1s; }
                    .lg-center   { animation: lg-center         2.7s ease-in-out infinite; }
                    .lg-shadow   { animation: lg-shadow-pulse   4.2s ease-in-out infinite; }
                    .lg-ambient  { animation: lg-ambient-pulse  3.2s ease-in-out infinite; }
                `}</style>
            </defs>

            {/* glow */}
            <circle className="lg-ambient" cx="180" cy="174" r="145" fill="url(#lg-ambient)"/>

            {/* ground shadow*/}
            <ellipse className="lg-shadow" cx="180" cy="258" rx="80" ry="14" fill="url(#lg-shadow)"/>

            {/* floating cube group */}
            <g className="lg-float">

                {/*top*/}
                <polygon
                    className="lg-face1"
                    points="180,72 256,114 180,156 104,114"
                    fill="#3a1f5c" stroke="#E0C8FF" strokeWidth="1.8"
                />
                {/*left*/}
                <polygon
                    className="lg-face2"
                    points="104,114 180,156 180,242 104,200"
                    fill="#2a1040" stroke="#C9A0F0" strokeWidth="1.8"
                />
                {/*right face */}
                <polygon
                    className="lg-face1"
                    points="256,114 180,156 180,242 256,200"
                    fill="#432866" stroke="#E0C8FF" strokeWidth="1.8"
                />

                {/*inner depth*/}
                <line className="lg-edge1" x1="180" y1="156" x2="180" y2="242" stroke="#E0C8FF" strokeWidth="1.2"/>
                <line className="lg-edge2" x1="180" y1="156" x2="104" y2="114" stroke="#C9A0F0" strokeWidth="1.2"/>
                <line className="lg-edge3" x1="180" y1="156" x2="256" y2="114" stroke="#E0C8FF" strokeWidth="1.2"/>

                {/*corner dots */}
                <circle className="lg-k1" cx="180" cy="72"  r="6"   fill="#E0C8FF"/>
                <circle className="lg-k2" cx="256" cy="114" r="5"   fill="#C9A0F0"/>
                <circle className="lg-k3" cx="104" cy="114" r="5"   fill="#E0C8FF"/>
                <circle className="lg-k1" cx="180" cy="242" r="6"   fill="#C9A0F0"/>
                <circle className="lg-k2" cx="104" cy="200" r="4.5" fill="#E0C8FF" opacity="0.75"/>
                <circle className="lg-k3" cx="256" cy="200" r="4.5" fill="#C9A0F0" opacity="0.75"/>

                {/*center glow */}
                <circle className="lg-center" cx="180" cy="156" r="9" fill="#E0C8FF"/>

            </g>
        </svg>
    );
}

export function CubeLogoSmall({ size = 26 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 26 26" fill="none">
            <polygon points="13,2 21,6.5 13,11 5,6.5"  fill="#3a1f5c" stroke="#E0C8FF" strokeWidth="1.2"/>
            <polygon points="5,6.5 13,11 13,20 5,15.5"  fill="#2a1040" stroke="#C9A0F0" strokeWidth="1.2"/>
            <polygon points="21,6.5 13,11 13,20 21,15.5" fill="#432866" stroke="#E0C8FF" strokeWidth="1.2"/>
            <circle cx="13" cy="11" r="2" fill="#E0C8FF"/>
        </svg>
    );
}
