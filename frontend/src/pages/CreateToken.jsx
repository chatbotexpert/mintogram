// frontend/src/pages/CreateToken.jsx
import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useTokenDeploy } from '../hooks/useTokenDeploy';

// After running: cd contracts && npm run compile
// Copy the bytecode from:
// contracts/artifacts/src/MintogramToken.sol/MintogramToken.json
// and paste it as BYTECODE below
import BYTECODE from '../abi/MintogramToken.bytecode.js';

const inputStyle = { width:'100%', background:'#111827', border:'1px solid rgba(255,255,255,0.07)', borderRadius:10, padding:'11px 13px', color:'#f0f4ff', fontFamily:'DM Mono,monospace', fontSize:'0.82rem', outline:'none', boxSizing:'border-box' };

function Toggle({ label, desc, value, onChange }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 0', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
      <div>
        <div style={{ fontSize:'0.77rem' }}>{label}</div>
        <div style={{ fontSize:'0.63rem', color:'#6b7a99' }}>{desc}</div>
      </div>
      <div onClick={() => onChange(!value)} style={{ width:42, height:23, background: value ? '#00f5c4' : '#161e30', borderRadius:100, cursor:'pointer', border:`1px solid ${value ? '#00f5c4' : 'rgba(255,255,255,0.07)'}`, position:'relative', transition:'background 0.2s' }}>
        <div style={{ position:'absolute', width:17, height:17, background:'white', borderRadius:'50%', top:2, left: value ? 21 : 2, transition:'left 0.2s' }} />
      </div>
    </div>
  );
}

export default function CreateToken() {
  const { address, isConnected } = useAccount();
  const { status, contractAddress, txHash, error, deploy, reset } = useTokenDeploy();

  const [form, setForm] = useState({ name:'', symbol:'', supply:'', decimals:'18', mintable:false, burnable:true, pausable:false });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleDeploy() {
    await deploy({ ...form, totalSupply: form.supply, bytecode: BYTECODE });
  }

  if (!isConnected) return <div style={{ textAlign:'center', padding:'80px 0', color:'#6b7a99' }}>Connect your wallet to deploy tokens.</div>;

  return (
    <div style={{ maxWidth:580 }}>
      <h1 style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.5rem', letterSpacing:'-0.03em', marginBottom:4 }}>Create Token</h1>
      <p style={{ color:'#6b7a99', fontSize:'0.77rem', marginBottom:24 }}>Deploy a real ERC-20 on any supported chain. MetaMask will show the gas cost.</p>

      <div style={{ background:'#0c1120', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, padding:28 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:14 }}>
          {[
            { key:'name',     label:'Token Name', placeholder:'My Token'  },
            { key:'symbol',   label:'Symbol',     placeholder:'MTK', max:6 },
            { key:'supply',   label:'Total Supply', placeholder:'1000000', type:'number' },
            { key:'decimals', label:'Decimals',     placeholder:'18', type:'number' },
          ].map(({ key, label, placeholder, type, max }) => (
            <div key={key}>
              <div style={{ fontSize:'0.65rem', color:'#6b7a99', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:7 }}>{label}</div>
              <input value={form[key]} onChange={e => set(key, e.target.value)} type={type || 'text'} placeholder={placeholder} maxLength={max} style={inputStyle} />
            </div>
          ))}
        </div>

        <div style={{ marginBottom:16 }}>
          <div style={{ fontSize:'0.65rem', color:'#6b7a99', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:10 }}>Token Features</div>
          <Toggle label="Mintable"  desc="Owner can mint more tokens" value={form.mintable}  onChange={v => set('mintable', v)} />
          <Toggle label="Burnable"  desc="Holders can burn tokens"     value={form.burnable}  onChange={v => set('burnable', v)} />
          <Toggle label="Pausable"  desc="Owner can pause transfers"   value={form.pausable}  onChange={v => set('pausable', v)} />
        </div>

        <div style={{ background:'rgba(124,111,255,0.06)', border:'1px solid rgba(124,111,255,0.15)', borderRadius:10, padding:'11px 14px', marginBottom:16, fontSize:'0.7rem', color:'#7c6fff', lineHeight:1.6 }}>
          🔐 Deployment sends a real on-chain transaction. MetaMask will show the exact gas fee before you confirm.
        </div>

        {error && <div style={{ background:'rgba(248,113,113,0.08)', border:'1px solid rgba(248,113,113,0.2)', borderRadius:10, padding:'10px 14px', fontSize:'0.72rem', color:'#f87171', marginBottom:12 }}>{error}</div>}

        {contractAddress && (
          <div style={{ background:'rgba(0,245,196,0.05)', border:'1px solid rgba(0,245,196,0.2)', borderRadius:14, padding:'16px 18px', marginBottom:16 }}>
            <div style={{ color:'#00f5c4', fontFamily:'Syne,sans-serif', fontWeight:700, marginBottom:10 }}>✅ Token Deployed!</div>
            {[
              ['Contract', contractAddress],
              ['Tx Hash',  txHash],
            ].map(([label, val]) => (
              <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', fontSize:'0.72rem', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color:'#6b7a99' }}>{label}</span>
                <span style={{ wordBreak:'break-all', textAlign:'right', maxWidth:260, fontSize:'0.68rem' }}>{val}</span>
              </div>
            ))}
          </div>
        )}

        {status !== 'done' ? (
          <button onClick={handleDeploy} disabled={!form.name || !form.symbol || !form.supply || ['signing','pending'].includes(status)}
            style={{ width:'100%', padding:15, background:'linear-gradient(135deg,#7c6fff,#a28bff)', color:'#fff', border:'none', borderRadius:12, fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:'0.95rem', cursor:'pointer', transition:'all 0.2s', opacity: (!form.name || !form.symbol || !form.supply) ? 0.5 : 1 }}>
            {status === 'signing' ? '⟳ Waiting for MetaMask…' :
             status === 'pending' ? '⟳ Deploying on-chain…' :
             '✦ Deploy Token →'}
          </button>
        ) : (
          <button onClick={reset} style={{ width:'100%', padding:15, background:'#00f5c4', color:'#050810', border:'none', borderRadius:12, fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:'0.95rem', cursor:'pointer' }}>
            Deploy Another Token
          </button>
        )}
      </div>
    </div>
  );
}
