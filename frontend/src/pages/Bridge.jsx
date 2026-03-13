// frontend/src/pages/Bridge.jsx
import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useBridge } from '../hooks/useBridge';

const CHAINS = [
  { key:'ethereum', label:'Ethereum',  color:'#627eea' },
  { key:'bnb',      label:'BNB Chain', color:'#f0b90b' },
  { key:'polygon',  label:'Polygon',   color:'#8247e5' },
  { key:'goerli',   label:'Goerli Testnet', color:'#627eea' },
];

// Replace with your deployed MintogramBridge contract addresses after running:
// cd contracts && npm run deploy
const BRIDGE_CONTRACTS = {
  ethereum: process.env.REACT_APP_BRIDGE_ETH  || '0x0000000000000000000000000000000000000000',
  bnb:      process.env.REACT_APP_BRIDGE_BNB  || '0x0000000000000000000000000000000000000000',
  polygon:  process.env.REACT_APP_BRIDGE_POLY || '0x0000000000000000000000000000000000000000',
};

export default function Bridge() {
  const { address, isConnected } = useAccount();
  const { status, quote, txHash, error, fetchQuote, executeBridge, reset } = useBridge();

  const [from,   setFrom]   = useState('ethereum');
  const [to,     setTo]     = useState('polygon');
  const [amount, setAmount] = useState('');

  const fromChain = CHAINS.find(c => c.key === from);
  const toChain   = CHAINS.find(c => c.key === to);

  async function handleQuote() {
    if (!amount || !address) return;
    await fetchQuote({ from, to, amount, recipient: address });
  }

  async function handleBridge() {
    if (!quote || !address) return;
    await executeBridge({
      bridgeContractAddress: BRIDGE_CONTRACTS[from],
      fromChain: from, toChain: to, amount,
      recipient: address, nativeFee: quote.layerZeroFee,
    });
  }

  const inputStyle = { width:'100%', background:'#111827', border:'1px solid rgba(255,255,255,0.07)', borderRadius:10, padding:'11px 13px', color:'#f0f4ff', fontFamily:'DM Mono,monospace', fontSize:'0.82rem', outline:'none' };
  const selectStyle = { ...inputStyle, cursor:'pointer', appearance:'none' };
  const btnStyle = (color) => ({ width:'100%', padding:15, background: color || '#00f5c4', color: color ? '#fff' : '#050810', border:'none', borderRadius:12, fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:'0.95rem', cursor:'pointer', marginTop:12, transition:'all 0.2s' });

  if (!isConnected) return <div style={{ textAlign:'center', padding:'80px 0', color:'#6b7a99' }}>Connect your wallet to bridge tokens.</div>;

  return (
    <div style={{ maxWidth:500, margin:'0 auto' }}>
      <h1 style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.5rem', letterSpacing:'-0.03em', marginBottom:4 }}>Cross-Chain Bridge</h1>
      <p style={{ color:'#6b7a99', fontSize:'0.77rem', marginBottom:24 }}>Powered by LayerZero. Sign once, bridge anywhere.</p>

      <div style={{ background:'#0c1120', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, padding:28 }}>
        {/* From */}
        <div style={{ fontSize:'0.65rem', color:'#6b7a99', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:8 }}>From</div>
        <div style={{ display:'flex', alignItems:'center', gap:10, background:'#111827', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:'13px 16px', marginBottom:14 }}>
          <div style={{ width:10, height:10, borderRadius:'50%', background: fromChain?.color, flexShrink:0 }} />
          <select value={from} onChange={e => setFrom(e.target.value)} style={selectStyle}>
            {CHAINS.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </div>

        {/* Swap */}
        <button onClick={() => { const tmp=from; setFrom(to); setTo(tmp); reset(); }} style={{ width:36, height:36, background:'#111827', border:'1px solid rgba(255,255,255,0.12)', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', margin:'-4px auto 14px', fontSize:'1rem', color:'#f0f4ff', transition:'transform 0.25s' }}>⇅</button>

        {/* To */}
        <div style={{ fontSize:'0.65rem', color:'#6b7a99', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:8 }}>To</div>
        <div style={{ display:'flex', alignItems:'center', gap:10, background:'#111827', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:'13px 16px', marginBottom:14 }}>
          <div style={{ width:10, height:10, borderRadius:'50%', background: toChain?.color, flexShrink:0 }} />
          <select value={to} onChange={e => setTo(e.target.value)} style={selectStyle}>
            {CHAINS.filter(c => c.key !== from).map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </div>

        {/* Amount */}
        <div style={{ fontSize:'0.65rem', color:'#6b7a99', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:8 }}>Amount (USDT)</div>
        <div style={{ background:'#111827', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:14, marginBottom:14 }}>
          <input value={amount} onChange={e => { setAmount(e.target.value); reset(); }} type="number" placeholder="0.00" style={{ ...inputStyle, background:'transparent', border:'none', fontSize:'2rem', fontFamily:'Syne,sans-serif', fontWeight:800, padding:0 }} />
          <div style={{ fontSize:'0.68rem', color:'#6b7a99', marginTop:4 }}>≈ ${parseFloat(amount || 0).toFixed(2)} USD</div>
        </div>

        {/* Quote box */}
        {quote && (
          <div style={{ background:'#111827', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:'13px 16px', marginBottom:14, fontSize:'0.7rem' }}>
            {[
              ['Protocol', 'LayerZero', '#7c6fff'],
              ['Bridge Fee', quote.bridgeFee + ' USDT', null],
              ['LayerZero Fee', quote.layerZeroFee + ' ETH', null],
              ['Gas (est.)', quote.gasPrice, null],
              ['Est. Time', quote.estimatedTime, null],
              ['You Receive', quote.youReceive + ' USDT', '#00f5c4'],
            ].map(([label, val, color]) => (
              <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', color:'#6b7a99' }}>
                <span>{label}</span>
                <span style={{ color: color || '#f0f4ff', fontFamily: color ? 'Syne,sans-serif' : 'DM Mono,monospace', fontWeight: color ? 700 : 400 }}>{val}</span>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && <div style={{ background:'rgba(248,113,113,0.08)', border:'1px solid rgba(248,113,113,0.2)', borderRadius:10, padding:'10px 14px', fontSize:'0.72rem', color:'#f87171', marginBottom:12 }}>{error}</div>}

        {/* Tx hash */}
        {txHash && (
          <div style={{ background:'rgba(0,245,196,0.06)', border:'1px solid rgba(0,245,196,0.2)', borderRadius:10, padding:'10px 14px', fontSize:'0.7rem', marginBottom:12 }}>
            ✅ Tx: <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noreferrer" style={{ color:'#00f5c4' }}>{txHash.slice(0,18)}…</a>
          </div>
        )}

        {/* Actions */}
        {!quote && status !== 'done' && (
          <button onClick={handleQuote} disabled={!amount || status==='quoting'} style={btnStyle()}>
            {status === 'quoting' ? '⟳ Getting Quote…' : 'Get Bridge Quote →'}
          </button>
        )}
        {quote && status !== 'done' && (
          <>
            <button onClick={handleBridge} disabled={['signing','pending'].includes(status)} style={btnStyle()}>
              {status === 'signing'  ? '⟳ Waiting for wallet…' :
               status === 'pending'  ? '⟳ Broadcasting…' :
               `Bridge ${amount} USDT →`}
            </button>
            <button onClick={reset} style={{ ...btnStyle('#111827'), color:'#6b7a99', border:'1px solid rgba(255,255,255,0.07)', marginTop:8 }}>Cancel</button>
          </>
        )}
        {status === 'done' && (
          <button onClick={reset} style={btnStyle()}>Bridge Again ✓</button>
        )}
      </div>
    </div>
  );
}
