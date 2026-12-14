// AgentFlow AI concept: a small agent workflow graph with dashed "flowing"
// edges and a packet travelling down one path (SVG animation, no JS).
const EDGES = [
  "M240 54 V96",
  "M240 140 C240 165 120 160 120 190",
  "M240 140 C240 165 360 160 360 190",
  "M120 234 C120 260 240 252 240 272",
  "M360 234 C360 260 240 252 240 272",
];
const PACKET_PATH = "M240 54 V96 L240 140 C240 165 120 160 120 190 L120 234 C120 260 240 252 240 272";

// kind: "" normal, "k" key step (iris border), "h" human step (dashed saffron)
const NODES = [
  { kind: "", x: 170, y: 10, w: 140, cx: 240, title: "Trigger", sub: "New request" },
  { kind: "k", x: 160, y: 96, w: 160, cx: 240, title: "Agent", sub: "Plans the steps" },
  { kind: "", x: 50, y: 190, w: 140, cx: 120, title: "Tool", sub: "Search data" },
  { kind: "", x: 290, y: 190, w: 140, cx: 360, title: "Tool", sub: "Draft reply" },
  { kind: "h", x: 165, y: 272, w: 150, cx: 240, title: "Human review", sub: "Approve and send" },
];

export default function AgentFlowScene({ on }) {
  return (
    <div className={`scene${on ? " on" : ""}`}>
      <svg className="graph" viewBox="0 0 480 330" role="img" aria-label="Agent workflow concept">
        {EDGES.map((d) => (
          <g key={d}><path className="edge" d={d} /><path className="flow" d={d} /></g>
        ))}
        <circle className="pkt" r="5">
          <animateMotion dur="3.2s" repeatCount="indefinite" path={PACKET_PATH} />
        </circle>
        {NODES.map((n) => (
          <g key={n.title + n.sub} className={n.kind ? `node ${n.kind}` : "node"}>
            <rect x={n.x} y={n.y} width={n.w} height="44" rx="12" />
            <text x={n.cx} y={n.y + 20} textAnchor="middle">{n.title}</text>
            <text className="sub" x={n.cx} y={n.y + 35} textAnchor="middle">{n.sub}</text>
          </g>
        ))}
      </svg>
      <p className="concept">Concept preview. Details coming soon.</p>
    </div>
  );
}
