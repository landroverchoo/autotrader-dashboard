import { useState, useEffect } from "react";

const MOCK_POSITIONS = [
  {
    symbol: "TQQQ", slot: 1, current_price: 42.35, avg_price: 45.80,
    total_shares: 85, total_invested: 3893, eval_amount: 3599.75,
    pnl: -293.25, pnl_pct: -7.53, remaining_cash: 3607,
    stock_ratio: 49.95, tranche_progress: "8/20",
    rebalance_count: 2, total_rebalance_cash: 412.50,
  },
  {
    symbol: "SOXL", slot: 2, current_price: 18.92, avg_price: 22.15,
    total_shares: 120, total_invested: 2658, eval_amount: 2270.40,
    pnl: -387.60, pnl_pct: -14.59, remaining_cash: 4842,
    stock_ratio: 31.92, tranche_progress: "5/20",
    rebalance_count: 1, total_rebalance_cash: 185.20,
  },
  {
    symbol: "TECL", slot: 3, current_price: 55.10, avg_price: 52.30,
    total_shares: 45, total_invested: 2353.50, eval_amount: 2479.50,
    pnl: 126, pnl_pct: 5.35, remaining_cash: 5146.50,
    stock_ratio: 32.52, tranche_progress: "4/20",
    rebalance_count: 3, total_rebalance_cash: 634.80,
  },
];

const MOCK_SCAN = [
  { symbol: "TQQQ", score: 82, drawdown: 22.4, rsi: 28.3, reason: "최적 낙폭 22% | 과매도 RSI=28" },
  { symbol: "SOXL", score: 78, drawdown: 31.2, rsi: 25.1, reason: "큰 낙폭 31% | 극도 과매도 RSI=25" },
  { symbol: "TECL", score: 71, drawdown: 18.5, rsi: 33.7, reason: "적정 낙폭 19% | 골든크로스" },
  { symbol: "LABU", score: 65, drawdown: 35.8, rsi: 31.2, reason: "큰 낙폭 36% | 과매도" },
  { symbol: "FAS",  score: 58, drawdown: 12.1, rsi: 42.5, reason: "낙폭 12% | 거래량 급증" },
  { symbol: "FNGU", score: 52, drawdown: 26.3, rsi: 38.9, reason: "최적 낙폭 26%" },
];

function fmt(n, d = 2) { return n?.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); }

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < breakpoint);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [breakpoint]);
  return isMobile;
}

export default function Dashboard() {
  const [positions] = useState(MOCK_POSITIONS);
  const [scan] = useState(MOCK_SCAN);
  const [emergencyStop, setEmergencyStop] = useState(false);
  const [tab, setTab] = useState("portfolio");
  const [now, setNow] = useState(new Date());
  const mobile = useIsMobile();

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);

  const totals = positions.reduce((a, p) => ({
    invested: a.invested + p.total_invested,
    eval: a.eval + p.eval_amount,
    cash: a.cash + p.remaining_cash,
    rebalCash: a.rebalCash + p.total_rebalance_cash,
    pnl: a.pnl + p.pnl,
  }), { invested: 0, eval: 0, cash: 0, rebalCash: 0, pnl: 0 });

  const totalAsset = totals.eval + totals.cash;
  const totalPnlPct = totals.invested > 0 ? (totals.pnl / totals.invested * 100) : 0;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0e17", color: "#e2e8f0", fontFamily: "'JetBrains Mono', 'SF Mono', monospace" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid #1e293b", padding: mobile ? "12px 16px" : "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: mobile ? 8 : 12 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: emergencyStop ? "#ef4444" : "#22c55e", boxShadow: `0 0 8px ${emergencyStop ? "#ef4444" : "#22c55e"}` }} />
          <span style={{ fontSize: mobile ? 14 : 18, fontWeight: 700, letterSpacing: 1 }}>3X ETF AUTOTRADER</span>
          <span style={{ fontSize: 11, color: "#64748b", background: "#1e293b", padding: "2px 8px", borderRadius: 4 }}>VIRTUAL</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: mobile ? 8 : 16 }}>
          {!mobile && <span style={{ fontSize: 12, color: "#64748b" }}>{now.toLocaleString("ko-KR")}</span>}
          <button
            onClick={() => setEmergencyStop(!emergencyStop)}
            style={{
              padding: "6px 16px", borderRadius: 4, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 12,
              background: emergencyStop ? "#22c55e" : "#dc2626", color: "#fff",
            }}
          >
            {emergencyStop ? "▶ RESUME" : "■ STOP"}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ padding: mobile ? "12px 16px" : "20px 24px", display: "grid", gridTemplateColumns: mobile ? "repeat(2, 1fr)" : "repeat(5, 1fr)", gap: mobile ? 8 : 12 }}>
        <Card label="총 자산" value={`$${fmt(totalAsset)}`} sub={`투자 $${fmt(totals.invested)}`} mobile={mobile} />
        <Card label="평가손익" value={`$${fmt(totals.pnl)}`} sub={`${totalPnlPct >= 0 ? "+" : ""}${fmt(totalPnlPct)}%`} color={totals.pnl >= 0 ? "#22c55e" : "#ef4444"} mobile={mobile} />
        <Card label="잔여 현금" value={`$${fmt(totals.cash)}`} sub={`비중 ${fmt((totals.cash / totalAsset) * 100, 1)}%`} mobile={mobile} />
        <Card label="리밸런싱 회수" value={`$${fmt(totals.rebalCash)}`} sub={`총 ${positions.reduce((a, p) => a + p.rebalance_count, 0)}회`} color="#3b82f6" mobile={mobile} />
        <Card label="활성 포지션" value={`${positions.length}/3`} sub="슬롯 가동" mobile={mobile} style={mobile ? { gridColumn: "1 / -1" } : {}} />
      </div>

      {/* Tab Navigation */}
      <div style={{ padding: mobile ? "0 16px" : "0 24px", display: "flex", gap: 4, borderBottom: "1px solid #1e293b", overflowX: "auto" }}>
        {["portfolio", "scanner", "config"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: mobile ? "8px 14px" : "10px 20px", border: "none", cursor: "pointer", fontSize: mobile ? 12 : 13, fontWeight: 600,
            background: tab === t ? "#1e293b" : "transparent", color: tab === t ? "#e2e8f0" : "#64748b",
            borderRadius: "6px 6px 0 0", fontFamily: "inherit", whiteSpace: "nowrap",
          }}>
            {t === "portfolio" ? "📊 포트폴리오" : t === "scanner" ? "🔍 스캐너" : "⚙️ 설정"}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ padding: mobile ? "12px 16px" : "20px 24px" }}>
        {tab === "portfolio" && <PortfolioTab positions={positions} mobile={mobile} />}
        {tab === "scanner" && <ScannerTab scan={scan} mobile={mobile} />}
        {tab === "config" && <ConfigTab mobile={mobile} />}
      </div>
    </div>
  );
}

function Card({ label, value, sub, color, mobile, style = {} }) {
  return (
    <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 8, padding: mobile ? "12px 14px" : "16px 18px", ...style }}>
      <div style={{ fontSize: mobile ? 10 : 11, color: "#64748b", marginBottom: mobile ? 4 : 6, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</div>
      <div style={{ fontSize: mobile ? 18 : 22, fontWeight: 700, color: color || "#e2e8f0" }}>{value}</div>
      {sub && <div style={{ fontSize: mobile ? 11 : 12, color: color || "#94a3b8", marginTop: mobile ? 2 : 4 }}>{sub}</div>}
    </div>
  );
}

function PortfolioTab({ positions, mobile }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: mobile ? 12 : 16 }}>
      {positions.map(p => (
        <PositionCard key={p.symbol} pos={p} mobile={mobile} />
      ))}
    </div>
  );
}

function PositionCard({ pos, mobile }) {
  const trancheParts = pos.tranche_progress.split("/");
  const tranchePct = (parseInt(trancheParts[0]) / parseInt(trancheParts[1])) * 100;
  const isProfitable = pos.pnl >= 0;

  if (mobile) {
    return (
      <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 10, padding: 16 }}>
        {/* Top: Symbol + PnL */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: "#f8fafc" }}>{pos.symbol}</span>
              <span style={{ fontSize: 10, color: "#475569", background: "#1e293b", padding: "2px 6px", borderRadius: 3 }}>SLOT {pos.slot}</span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, marginTop: 2 }}>${fmt(pos.current_price)}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>평단 ${fmt(pos.avg_price)} · {pos.total_shares}주</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, color: "#64748b", marginBottom: 2 }}>평가손익</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: isProfitable ? "#22c55e" : "#ef4444" }}>
              {isProfitable ? "+" : ""}${fmt(pos.pnl)}
            </div>
            <div style={{ fontSize: 12, color: isProfitable ? "#22c55e" : "#ef4444" }}>
              {isProfitable ? "+" : ""}{fmt(pos.pnl_pct)}%
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#64748b", marginBottom: 4 }}>
            <span>매수 진행</span>
            <span style={{ fontWeight: 700, color: "#e2e8f0" }}>{pos.tranche_progress}</span>
          </div>
          <div style={{ height: 6, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ width: `${tranchePct}%`, height: "100%", background: "linear-gradient(90deg, #3b82f6, #8b5cf6)", borderRadius: 3 }} />
          </div>
        </div>

        {/* Bottom Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          <div style={{ background: "#0a0e17", borderRadius: 6, padding: "8px 10px" }}>
            <div style={{ fontSize: 9, color: "#64748b", marginBottom: 2 }}>잔여 현금</div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>${fmt(pos.remaining_cash, 0)}</div>
          </div>
          <div style={{ background: "#0a0e17", borderRadius: 6, padding: "8px 10px" }}>
            <div style={{ fontSize: 9, color: "#64748b", marginBottom: 2 }}>주식비중</div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{fmt(pos.stock_ratio, 1)}%</div>
          </div>
          <div style={{ background: "#0a0e17", borderRadius: 6, padding: "8px 10px" }}>
            <div style={{ fontSize: 9, color: "#64748b", marginBottom: 2 }}>리밸런싱</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#3b82f6" }}>${fmt(pos.total_rebalance_cash, 0)}</div>
          </div>
        </div>

        {/* Stock/Cash ratio bar */}
        <div style={{ display: "flex", height: 4, borderRadius: 2, overflow: "hidden", marginTop: 10, background: "#1e293b" }}>
          <div style={{ width: `${pos.stock_ratio}%`, background: "#8b5cf6" }} />
          <div style={{ flex: 1, background: "#22c55e" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "#64748b", marginTop: 2 }}>
          <span>주식 {fmt(pos.stock_ratio, 0)}%</span>
          <span>현금 {fmt(100 - pos.stock_ratio, 0)}%</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 10, padding: 20, display: "grid", gridTemplateColumns: "200px 1fr 1fr 1fr", gap: 24, alignItems: "center" }}>
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 24, fontWeight: 800, color: "#f8fafc" }}>{pos.symbol}</span>
          <span style={{ fontSize: 11, color: "#475569", background: "#1e293b", padding: "2px 6px", borderRadius: 3 }}>SLOT {pos.slot}</span>
        </div>
        <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>${fmt(pos.current_price)}</div>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>평단 ${fmt(pos.avg_price)} · {pos.total_shares}주</div>
      </div>
      <div>
        <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4 }}>평가손익</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: isProfitable ? "#22c55e" : "#ef4444" }}>
          {isProfitable ? "+" : ""}${fmt(pos.pnl)}
        </div>
        <div style={{ fontSize: 13, color: isProfitable ? "#22c55e" : "#ef4444" }}>
          {isProfitable ? "+" : ""}{fmt(pos.pnl_pct)}%
        </div>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>평가액 ${fmt(pos.eval_amount)}</div>
      </div>
      <div>
        <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4 }}>매수 진행</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ flex: 1, height: 8, background: "#1e293b", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ width: `${tranchePct}%`, height: "100%", background: "linear-gradient(90deg, #3b82f6, #8b5cf6)", borderRadius: 4, transition: "width 0.3s" }} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, minWidth: 45, textAlign: "right" }}>{pos.tranche_progress}</span>
        </div>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 6 }}>잔여 현금 ${fmt(pos.remaining_cash)}</div>
        <div style={{ fontSize: 12, color: "#64748b" }}>주식비중 {fmt(pos.stock_ratio, 1)}%</div>
      </div>
      <div>
        <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4 }}>리밸런싱</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#3b82f6" }}>${fmt(pos.total_rebalance_cash)}</div>
        <div style={{ fontSize: 12, color: "#64748b" }}>누적 회수 ({pos.rebalance_count}회)</div>
        <div style={{ display: "flex", height: 6, borderRadius: 3, overflow: "hidden", marginTop: 8, background: "#1e293b" }}>
          <div style={{ width: `${pos.stock_ratio}%`, background: "#8b5cf6" }} />
          <div style={{ flex: 1, background: "#22c55e" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#64748b", marginTop: 2 }}>
          <span>주식 {fmt(pos.stock_ratio, 0)}%</span>
          <span>현금 {fmt(100 - pos.stock_ratio, 0)}%</span>
        </div>
      </div>
    </div>
  );
}

function ScannerTab({ scan, mobile }) {
  if (mobile) {
    return (
      <div>
        <div style={{ fontSize: 11, color: "#64748b", marginBottom: 12 }}>최근 스캔: 2026-03-02 09:00 KST · 유니버스 18개 종목</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {scan.map((s, i) => (
            <div key={s.symbol} style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 10, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, borderRadius: "50%", background: i < 3 ? "#3b82f6" : "#1e293b", color: i < 3 ? "#fff" : "#64748b", fontWeight: 700, fontSize: 12 }}>
                    {i + 1}
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 700 }}>{s.symbol}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 50, height: 5, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ width: `${s.score}%`, height: "100%", background: s.score >= 70 ? "#22c55e" : s.score >= 50 ? "#eab308" : "#ef4444", borderRadius: 3 }} />
                  </div>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{s.score}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, fontSize: 12, marginBottom: 6 }}>
                <span style={{ color: "#ef4444" }}>낙폭 -{fmt(s.drawdown, 1)}%</span>
                <span style={{ color: s.rsi <= 30 ? "#ef4444" : s.rsi <= 40 ? "#eab308" : "#94a3b8" }}>RSI {fmt(s.rsi, 1)}</span>
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{s.reason}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ fontSize: 13, color: "#64748b", marginBottom: 16 }}>최근 스캔: 2026-03-02 09:00 KST · 유니버스 18개 종목</div>
      <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 10, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #1e293b" }}>
              {["순위", "종목", "종합점수", "낙폭 %", "RSI", "선별 사유"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, color: "#64748b", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {scan.map((s, i) => (
              <tr key={s.symbol} style={{ borderBottom: "1px solid #1e293b", background: i < 3 ? "rgba(59,130,246,0.05)" : "transparent" }}>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: "50%", background: i < 3 ? "#3b82f6" : "#1e293b", color: i < 3 ? "#fff" : "#64748b", fontWeight: 700, fontSize: 13 }}>
                    {i + 1}
                  </span>
                </td>
                <td style={{ padding: "12px 16px", fontWeight: 700, fontSize: 15 }}>{s.symbol}</td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 80, height: 6, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${s.score}%`, height: "100%", background: s.score >= 70 ? "#22c55e" : s.score >= 50 ? "#eab308" : "#ef4444", borderRadius: 3 }} />
                    </div>
                    <span style={{ fontWeight: 600 }}>{s.score}</span>
                  </div>
                </td>
                <td style={{ padding: "12px 16px", color: "#ef4444" }}>-{fmt(s.drawdown, 1)}%</td>
                <td style={{ padding: "12px 16px", color: s.rsi <= 30 ? "#ef4444" : s.rsi <= 40 ? "#eab308" : "#94a3b8" }}>{fmt(s.rsi, 1)}</td>
                <td style={{ padding: "12px 16px", fontSize: 12, color: "#94a3b8" }}>{s.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ConfigTab({ mobile }) {
  const configs = [
    { label: "전체 시드", value: "₩30,000,000", desc: "3등분 → 종목당 ₩10,000,000" },
    { label: "분할 횟수", value: "20회", desc: "1회 매수금 = 시드 ÷ 20" },
    { label: "매수 트리거", value: "-2.5%", desc: "직전 매수가 대비 하락률" },
    { label: "리밸런싱 목표", value: "50:50", desc: "주식:현금 비중 목표" },
    { label: "리밸런싱 트리거", value: "5%", desc: "목표 대비 이탈률" },
    { label: "리밸런싱 주기", value: "4시간", desc: "체크 간격" },
    { label: "스캐너 갱신", value: "7일", desc: "유니버스 재스캔 주기" },
    { label: "최대 손실", value: "-50%", desc: "종목당 허용 최대 손실" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "1fr 1fr", gap: mobile ? 8 : 12 }}>
      {configs.map(c => (
        <div key={c.label} style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 8, padding: mobile ? "12px 14px" : "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: mobile ? 12 : 13, fontWeight: 600 }}>{c.label}</div>
            <div style={{ fontSize: mobile ? 10 : 11, color: "#64748b", marginTop: 2 }}>{c.desc}</div>
          </div>
          <div style={{ fontSize: mobile ? 16 : 18, fontWeight: 700, color: "#3b82f6", marginLeft: 12 }}>{c.value}</div>
        </div>
      ))}
      <div style={{ gridColumn: "1 / -1", background: "#111827", border: "1px solid #1e293b", borderRadius: 8, padding: mobile ? 14 : 18 }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>TradingView 웹훅 설정</div>
        <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8 }}>Alert Message에 아래 JSON을 입력하세요:</div>
        <pre style={{ background: "#0a0e17", padding: 12, borderRadius: 6, fontSize: mobile ? 10 : 12, color: "#22c55e", overflow: "auto", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
{`{
  "secret": "your-webhook-secret",
  "action": "buy",
  "symbol": "{{ticker}}",
  "price": {{close}},
  "message": "RSI oversold signal"
}`}
        </pre>
        <div style={{ fontSize: mobile ? 10 : 12, color: "#64748b", marginTop: 8, wordBreak: "break-all" }}>
          Webhook URL: <code style={{ color: "#3b82f6" }}>https://your-server.com/webhook</code>
        </div>
      </div>
    </div>
  );
}
