"use client";

import { useMemo, useState } from "react";
import { analyzeMessage, AnalysisResult } from "@/lib/analysis";

const outputFormat = (analysis: AnalysisResult | null) => {
  if (!analysis) return null;

  const lines: string[] = [];
  lines.push(`Risk Level: ${analysis.riskLevel}`);
  lines.push(`Reason: ${analysis.reason}`);
  lines.push(`Business Impact: ${analysis.businessImpact}`);
  lines.push(`Recommended Action: ${analysis.recommendedAction}`);

  if (analysis.suggestedReply) {
    const replies = Object.entries(analysis.suggestedReply)
      .map(([tone, content]) => `${titleCase(tone)}: ${content}`)
      .join("\n");
    lines.push(`Suggested Reply (if applicable):\n${replies}`);
  } else {
    lines.push("Suggested Reply (if applicable): No direct response recommended; monitor and log.");
  }

  if (analysis.isLead && typeof analysis.leadQualityScore === "number") {
    lines.push(`Lead Quality Score (if applicable): ${analysis.leadQualityScore}/10`);
  } else {
    lines.push("Lead Quality Score (if applicable): Not a lead");
  }

  lines.push(`Business Insight: ${analysis.businessInsight}`);
  return lines.join("\n\n");
};

const titleCase = (value: string) =>
  value
    .split(/[\s_]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export default function Home() {
  const [message, setMessage] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const hasContent = message.trim().length > 0;

  const handleAnalyze = () => {
    if (!hasContent) return;
    const result = analyzeMessage(message);
    setAnalysis(result);
    setSubmitted(true);
  };

  const intentBadgeClass = useMemo(() => {
    if (!analysis) return "badge safe";
    if (analysis.riskLevel === "High Risk Fraud") return "badge high-risk";
    if (analysis.riskLevel === "Suspicious") return "badge suspicious";
    return "badge safe";
  }, [analysis]);

  const formattedOutput = useMemo(() => outputFormat(analysis), [analysis]);

  return (
    <main className="container">
      <section>
        <span className={intentBadgeClass}>
          {analysis ? `${analysis.riskLevel} • ${analysis.intent}` : "Awaiting Analysis"}
        </span>
        <h1>Advanced Business Intelligence AI Agent</h1>
        <p>
          Paste any inbound business communication. The agent inspects intent, fraud risk, business
          implications, and produces a ready-to-send response along with decision guidance.
        </p>
      </section>

      <section className="card">
        <div className="input-group">
          <label htmlFor="message">
            <strong>Message</strong>
          </label>
          <textarea
            id="message"
            placeholder="Paste the email, chat, or request to analyze…"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>
        <button className="button-primary" onClick={handleAnalyze} disabled={!hasContent}>
          Analyze Message
        </button>
        {!hasContent && submitted && (
          <p className="hint">Enter a message to generate the structured business intelligence.</p>
        )}
      </section>

      {analysis && (
        <section className="analysis-grid">
          <div className="card">
            <h2>Operational Guidance</h2>
            <div className="analysis-output">
              <p>
                <strong>Risk Level:</strong> {analysis.riskLevel}
              </p>
              <p>
                <strong>Reason:</strong> {analysis.reason}
              </p>
              <p>
                <strong>Business Impact:</strong> {analysis.businessImpact}
              </p>
              <p>
                <strong>Recommended Action:</strong> {analysis.recommendedAction}
              </p>
            </div>
          </div>

          <div className="card">
            <h2>Response Intelligence</h2>
            <div className="analysis-output">
              {analysis.suggestedReply ? (
                Object.entries(analysis.suggestedReply).map(([tone, reply]) => (
                  <p key={tone}>
                    <strong>{titleCase(tone)}:</strong> {reply}
                  </p>
                ))
              ) : (
                <p>
                  <strong>Suggested Reply:</strong> No proactive response recommended at this time.
                </p>
              )}
              {analysis.isLead && typeof analysis.leadQualityScore === "number" ? (
                <p>
                  <strong>Lead Quality Score:</strong> {analysis.leadQualityScore}/10
                </p>
              ) : (
                <p>
                  <strong>Lead Quality Score:</strong> Not a sales lead
                </p>
              )}
            </div>
          </div>

          <div className="card">
            <h2>Business Insight</h2>
            <p className="insight">{analysis.businessInsight}</p>
          </div>

          <div className="card">
            <h2>Structured Output</h2>
            <pre>{formattedOutput}</pre>
          </div>
        </section>
      )}
    </main>
  );
}
