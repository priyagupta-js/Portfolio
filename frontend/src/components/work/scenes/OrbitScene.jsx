// Orbit ISS demo: an abstract wireframe of the site that slowly scrolls
// (pure CSS animation, runs while the scene is "on").
import { Lock } from "lucide-react";
import { ORBIT_DEMO as DEMO } from "@/data/projects";

const Card = ({ short }) => (
  <div className="wf-card"><b /><div className="bar s" />{short && <div className="bar s" style={{ width: "60%" }} />}</div>
);

export default function OrbitScene({ on }) {
  return (
    <div className={`scene${on ? " on" : ""}`} id="sc-orbit">
      <div className="browser">
        <div className="b-bar"><i /><i /><i /><span><Lock aria-hidden="true" />{DEMO.url}</span></div>
        <div className="b-view">
          <div className="wf">
            <div className="wf-nav"><div className="wf-logo" /><div className="wf-links"><i /><i /><i /><i /></div></div>
            <div className="wf-hero">
              <div className="bar" style={{ width: "70%" }} />
              <div className="bar" style={{ width: "50%" }} />
              <div className="bar s" style={{ width: "80%" }} />
              <div className="wf-btn" />
            </div>
            <span className="wf-label">{DEMO.labels[0]}</span>
            <div className="wf-cards"><Card short /><Card short /><Card short /></div>
            <span className="wf-label">{DEMO.labels[1]}</span>
            <div className="wf-cards"><Card /><Card /><Card /></div>
            <div className="wf-logos"><i /><i /><i /><i /><i /></div>
            <span className="wf-label">{DEMO.labels[2]}</span>
            <div className="wf-form"><i /><i /><i style={{ height: 44 }} /><div className="wf-btn" /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
